import { eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  products,
  productSpecifications,
  productImages,
  productMeasurements,
  productActivities,
  productLocationStock,
  productCategories,
  type NewProduct,
  type NewProductSpecification,
  type ProductImageItem,
  type ProductMeasurementItem,
} from "./schema";
import {
  collectProductFieldDiffs,
  collectSpecFieldDiffs,
  syncProductLocationStocks,
  type AuditDiffEntry,
} from "./catalog-audit-diff";

export interface CreateProductInput {
  product: Omit<NewProduct, "id" | "createdAt" | "updatedAt">;
  categoryIds?: string[];
  primaryCategoryId?: string;
  images?: ProductImageItem[];
  specifications?: Omit<NewProductSpecification, "id" | "productId" | "createdAt" | "updatedAt">;
  measurements?: ProductMeasurementItem[];
  locationStocks?: Array<{ locationId: string; quantity: number }>;
  source?: string;
  performedBy: { id?: string; name: string; email?: string; role?: string };
}

export async function createProduct(input: CreateProductInput) {
  await ensureDatabaseAndTablesExist();

  const totalStock = input.locationStocks?.length
    ? input.locationStocks.reduce((sum, ls) => sum + (Number(ls.quantity) || 0), 0)
    : input.product.stockQuantity || 0;

  const [createdProduct] = await db
    .insert(products)
    .values({
      ...input.product,
      stockQuantity: totalStock,
      createdById: input.performedBy.id || null,
      createdByName: input.performedBy.name,
      createdByRole: input.performedBy.role || "ADMIN",
      createdVia: input.source || "MANUAL",
      updatedById: input.performedBy.id || null,
      updatedByName: input.performedBy.name,
      updatedByRole: input.performedBy.role || "ADMIN",
    })
    .returning();

  if (input.categoryIds?.length) {
    for (let i = 0; i < input.categoryIds.length; i++) {
      const cId = input.categoryIds[i];
      const isPrimary = input.primaryCategoryId ? cId === input.primaryCategoryId : i === 0;
      await db.insert(productCategories).values({ productId: createdProduct.id, categoryId: cId, isPrimary }).onConflictDoNothing();
    }
  }

  if (input.images?.length) {
    await db.insert(productImages).values(input.images.map((img, idx) => ({ productId: createdProduct.id, url: img.url, alt: img.alt || createdProduct.name, isPrimary: Boolean(img.isPrimary ?? idx === 0), displayOrder: idx })));
  }
  if (input.specifications) await db.insert(productSpecifications).values({ ...input.specifications, productId: createdProduct.id });
  if (input.measurements?.length) {
    await db.insert(productMeasurements).values(input.measurements.map((m, idx) => ({ productId: createdProduct.id, attribute: m.attribute, value: m.value, unitCode: m.unitCode, unitSymbol: m.unitSymbol, displayOrder: idx })));
  }
  if (input.locationStocks?.length) {
    await db.insert(productLocationStock).values(input.locationStocks.map((ls) => ({ productId: createdProduct.id, locationId: ls.locationId, quantity: Number(ls.quantity) || 0 })));
  }

  await db.insert(productActivities).values({
    productId: createdProduct.id, actionType: "CREATION", fieldName: "product",
    newValue: `${createdProduct.name} (SKU: ${createdProduct.sku}, Price: ${createdProduct.price})`,
    reason: "Initial product creation", notes: `Created with ${totalStock} units across ${input.locationStocks?.length || 0} store(s)`,
    performedById: input.performedBy.id, performedByName: input.performedBy.name, performedByRole: input.performedBy.role || "ADMIN",
    performedByEmail: input.performedBy.email, source: input.source || "MANUAL",
  });
  return createdProduct;
}

export interface UpdateProductInput {
  productId: string;
  data: Partial<Omit<NewProduct, "id" | "createdAt" | "updatedAt">>;
  categoryIds?: string[]; primaryCategoryId?: string; images?: ProductImageItem[];
  specifications?: Partial<Omit<NewProductSpecification, "id" | "productId" | "createdAt" | "updatedAt">>;
  measurements?: ProductMeasurementItem[]; locationStocks?: Array<{ locationId: string; quantity: number }>;
  reason: string; source?: string;
  performedBy: { id?: string; name: string; email?: string; role?: string };
}

export async function updateProduct(input: UpdateProductInput) {
  await ensureDatabaseAndTablesExist();

  const [existing] = await db.select().from(products).where(eq(products.id, input.productId));
  if (!existing) throw new Error(`Product not found: ${input.productId}`);

  const auditEntries: AuditDiffEntry[] = collectProductFieldDiffs(existing, input.data);
  const newTotalStock = input.locationStocks
    ? input.locationStocks.reduce((sum, ls) => sum + (Number(ls.quantity) || 0), 0)
    : existing.stockQuantity;

  if (input.locationStocks && newTotalStock !== existing.stockQuantity) {
    auditEntries.push({
      fieldName: "stockQuantity", oldValue: String(existing.stockQuantity),
      newValue: String(newTotalStock), actionType: "STOCK_ADJUSTMENT",
    });
  }

  const [updated] = await db
    .update(products)
    .set({ ...input.data, stockQuantity: newTotalStock, updatedAt: new Date() })
    .where(eq(products.id, input.productId))
    .returning();

  if (input.categoryIds !== undefined) {
    const oldCats = await db.select().from(productCategories).where(eq(productCategories.productId, input.productId));
    const oldSig = oldCats.map((c) => `${c.categoryId}:${c.isPrimary}`).sort().join(",");
    const newSig = input.categoryIds.map((cId, i) => `${cId}:${input.primaryCategoryId ? cId === input.primaryCategoryId : i === 0}`).sort().join(",");
    await db.delete(productCategories).where(eq(productCategories.productId, input.productId));
    for (let i = 0; i < input.categoryIds.length; i++) {
      const cId = input.categoryIds[i];
      const isPrimary = input.primaryCategoryId ? cId === input.primaryCategoryId : i === 0;
      await db.insert(productCategories).values({ productId: input.productId, categoryId: cId, isPrimary }).onConflictDoNothing();
    }
    if (oldSig !== newSig) {
      auditEntries.push({ fieldName: "categories", oldValue: `${oldCats.length} category(s)`, newValue: `${input.categoryIds.length} category(s)`, actionType: "CATEGORY_ASSIGNMENT" });
    }
  }

  if (input.images !== undefined) {
    const oldImages = await db.select().from(productImages).where(eq(productImages.productId, input.productId));
    if (oldImages.map((i) => i.url).join("|") !== input.images.map((i) => i.url).join("|")) {
      await db.delete(productImages).where(eq(productImages.productId, input.productId));
      if (input.images.length > 0) {
        await db.insert(productImages).values(input.images.map((img, idx) => ({ productId: input.productId, url: img.url, alt: img.alt || updated.name, isPrimary: Boolean(img.isPrimary ?? idx === 0), displayOrder: idx })));
      }
      auditEntries.push({ fieldName: "images", oldValue: `${oldImages.length} image(s)`, newValue: `${input.images.length} image(s)`, actionType: "DETAIL_UPDATE" });
    }
  }

  if (input.specifications) {
    const [existingSpec] = await db.select().from(productSpecifications).where(eq(productSpecifications.productId, input.productId));
    auditEntries.push(...collectSpecFieldDiffs(existingSpec, input.specifications));
    if (existingSpec) {
      await db.update(productSpecifications).set({ ...input.specifications, updatedAt: new Date() }).where(eq(productSpecifications.productId, input.productId));
    } else {
      await db.insert(productSpecifications).values({ ...input.specifications, productId: input.productId });
    }
  }

  if (input.measurements !== undefined) {
    const oldMs = await db.select().from(productMeasurements).where(eq(productMeasurements.productId, input.productId));
    const oldSig = oldMs.map((m) => `${m.attribute}:${m.value}${m.unitSymbol}`).join(", ");
    const newSig = input.measurements.map((m) => `${m.attribute}:${m.value}${m.unitSymbol}`).join(", ");
    if (oldSig !== newSig) {
      await db.delete(productMeasurements).where(eq(productMeasurements.productId, input.productId));
      if (input.measurements.length > 0) {
        await db.insert(productMeasurements).values(input.measurements.map((m, idx) => ({ productId: input.productId, attribute: m.attribute, value: m.value, unitCode: m.unitCode, unitSymbol: m.unitSymbol, displayOrder: idx })));
      }
      auditEntries.push({ fieldName: "measurements", oldValue: oldSig || "None", newValue: newSig || "None", actionType: "DETAIL_UPDATE" });
    }
  }

  if (input.locationStocks) {
    auditEntries.push(...(await syncProductLocationStocks(input.productId, input.locationStocks)));
  }
  if (auditEntries.length > 0) {
    await db.insert(productActivities).values(
      auditEntries.map((e) => ({
        productId: input.productId, actionType: e.actionType, fieldName: e.fieldName,
        oldValue: e.oldValue, newValue: e.newValue, reason: input.reason || "Product updated",
        performedById: input.performedBy.id, performedByName: input.performedBy.name, performedByRole: input.performedBy.role || "ADMIN",
        performedByEmail: input.performedBy.email, source: input.source || "MANUAL",
      }))
    );
  }
  return updated;
}
