import { asc, eq, inArray, or } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { products, productActivities, unitsOfMeasure } from "./schema";

export interface SaveUnitPayload {
  id?: string;
  name: string;
  code: string;
  symbol: string;
  category: string;
  allowDecimal?: boolean;
  baseUnitCode?: string | null;
  conversionFactor?: string | null;
}

export async function getAllUnitsWithCounts() {
  await ensureDatabaseAndTablesExist();
  const allUnits = await db
    .select()
    .from(unitsOfMeasure)
    .orderBy(asc(unitsOfMeasure.displayOrder), asc(unitsOfMeasure.name));

  const allProds = await db
    .select({ primaryUnitId: products.primaryUnitId, secondaryUnitId: products.secondaryUnitId })
    .from(products);

  const countMap = new Map<string, number>();
  for (const p of allProds) {
    if (p.primaryUnitId) countMap.set(p.primaryUnitId, (countMap.get(p.primaryUnitId) || 0) + 1);
    if (p.secondaryUnitId && p.secondaryUnitId !== p.primaryUnitId) {
      countMap.set(p.secondaryUnitId, (countMap.get(p.secondaryUnitId) || 0) + 1);
    }
  }

  return allUnits.map((u) => ({ ...u, productCount: countMap.get(u.id) || 0 }));
}

export async function saveUnitOfMeasure(input: SaveUnitPayload) {
  await ensureDatabaseAndTablesExist();
  const cleanCode = input.code.trim().toUpperCase().replace(/\s+/g, "_");
  if (input.id) {
    const [updated] = await db
      .update(unitsOfMeasure)
      .set({
        name: input.name.trim(),
        code: cleanCode,
        symbol: input.symbol.trim(),
        category: input.category.trim().toUpperCase(),
        allowDecimal: Boolean(input.allowDecimal),
        baseUnitCode: input.baseUnitCode?.trim() || null,
        conversionFactor: input.conversionFactor || "1.0000",
        updatedAt: new Date(),
      })
      .where(eq(unitsOfMeasure.id, input.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(unitsOfMeasure)
    .values({
      name: input.name.trim(),
      code: cleanCode,
      symbol: input.symbol.trim(),
      category: input.category.trim().toUpperCase(),
      allowDecimal: Boolean(input.allowDecimal),
      baseUnitCode: input.baseUnitCode?.trim() || null,
      conversionFactor: input.conversionFactor || "1.0000",
      isActive: true,
    })
    .returning();
  return created;
}

export async function toggleUnitStatus(id: string, isActive: boolean) {
  await ensureDatabaseAndTablesExist();
  const [updated] = await db
    .update(unitsOfMeasure)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(unitsOfMeasure.id, id))
    .returning();
  return updated;
}

export async function migrateAndDeleteUnit(params: {
  sourceUnitId: string;
  targetUnitId?: string;
  deleteSource?: boolean;
  performedBy: { id?: string; name: string; email?: string };
}) {
  await ensureDatabaseAndTablesExist();
  const [source] = await db.select().from(unitsOfMeasure).where(eq(unitsOfMeasure.id, params.sourceUnitId));
  if (!source) throw new Error("Source unit not found");

  const affected = await db
    .select({ id: products.id, primaryUnitId: products.primaryUnitId, secondaryUnitId: products.secondaryUnitId })
    .from(products)
    .where(or(eq(products.primaryUnitId, params.sourceUnitId), eq(products.secondaryUnitId, params.sourceUnitId)));

  let migratedCount = 0;
  if (affected.length > 0) {
    if (!params.targetUnitId || params.targetUnitId === params.sourceUnitId) {
      throw new Error(`Cannot delete unit "${source.name}" while ${affected.length} product(s) use it. Select a target unit to migrate first.`);
    }
    const [target] = await db.select().from(unitsOfMeasure).where(eq(unitsOfMeasure.id, params.targetUnitId));
    if (!target) throw new Error("Target migration unit not found");

    for (const p of affected) {
      const nextPrimary = p.primaryUnitId === params.sourceUnitId ? target.id : p.primaryUnitId;
      const nextSecondary = p.secondaryUnitId === params.sourceUnitId ? target.id : p.secondaryUnitId;
      await db
        .update(products)
        .set({ primaryUnitId: nextPrimary, secondaryUnitId: nextSecondary, updatedAt: new Date() })
        .where(eq(products.id, p.id));

      await db.insert(productActivities).values({
        productId: p.id,
        actionType: "DETAIL_UPDATE",
        fieldName: "primaryUnitId",
        oldValue: `${source.name} (${source.symbol})`,
        newValue: `${target.name} (${target.symbol})`,
        reason: "Unit migration",
        performedById: params.performedBy.id,
        performedByName: params.performedBy.name,
        performedByEmail: params.performedBy.email,
      });
      migratedCount++;
    }
  }

  if (params.deleteSource) {
    await db.delete(unitsOfMeasure).where(eq(unitsOfMeasure.id, params.sourceUnitId));
  } else {
    await db.update(unitsOfMeasure).set({ isActive: false, updatedAt: new Date() }).where(eq(unitsOfMeasure.id, params.sourceUnitId));
  }

  return { success: true, migratedCount, deleted: Boolean(params.deleteSource) };
}

export async function bulkUpdateProductStatus(params: {
  productIds: string[];
  isActive: boolean;
  reason?: string;
  performedBy: { id?: string; name: string; email?: string };
}) {
  await ensureDatabaseAndTablesExist();
  if (!params.productIds.length) return { updatedCount: 0 };

  const existing = await db
    .select({ id: products.id, isActive: products.isActive })
    .from(products)
    .where(inArray(products.id, params.productIds));

  await db
    .update(products)
    .set({ isActive: params.isActive, isAvailable: params.isActive, updatedAt: new Date() })
    .where(inArray(products.id, params.productIds));

  const actionLabel = params.isActive ? "Active" : "Archived / Disabled";
  if (existing.length > 0) {
    await db.insert(productActivities).values(
      existing.map((p) => ({
        productId: p.id,
        actionType: "DETAIL_UPDATE",
        fieldName: "isActive",
        oldValue: p.isActive ? "Active" : "Archived / Disabled",
        newValue: actionLabel,
        reason: params.reason || (params.isActive ? "Bulk enabled" : "Bulk soft-deleted / disabled"),
        performedById: params.performedBy.id,
        performedByName: params.performedBy.name,
        performedByEmail: params.performedBy.email,
      }))
    );
  }

  return { updatedCount: existing.length };
}
