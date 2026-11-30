import { eq, desc, asc, or, inArray } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  products,
  categories,
  unitsOfMeasure,
  categoryActivities,
  categoryRelationships,
  productCategories,
} from "./schema";

export interface CreateUnitInput {
  name: string;
  code: string;
  symbol: string;
  category: string;
  allowDecimal?: boolean;
}

export async function createUnitOfMeasure(input: CreateUnitInput) {
  await ensureDatabaseAndTablesExist();
  const cleanCode = input.code.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "");
  const cleanName = input.name.trim();
  const cleanSymbol = input.symbol.trim() || cleanCode.toLowerCase();
  if (!cleanCode || !cleanName) {
    throw new Error("Unit name and code are required.");
  }

  const [existing] = await db
    .select()
    .from(unitsOfMeasure)
    .where(eq(unitsOfMeasure.code, cleanCode));

  if (existing) {
    if (!existing.isActive) {
      const [reactivated] = await db
        .update(unitsOfMeasure)
        .set({ isActive: true, name: cleanName, symbol: cleanSymbol, updatedAt: new Date() })
        .where(eq(unitsOfMeasure.id, existing.id))
        .returning();
      return reactivated;
    }
    return existing;
  }

  const [created] = await db
    .insert(unitsOfMeasure)
    .values({
      code: cleanCode,
      name: cleanName,
      symbol: cleanSymbol,
      category: input.category || "COUNT",
      allowDecimal: Boolean(input.allowDecimal),
      displayOrder: 50,
      isActive: true,
    })
    .returning();

  return created;
}

export async function getUnitsOfMeasure() {
  await ensureDatabaseAndTablesExist();
  return db
    .select()
    .from(unitsOfMeasure)
    .where(eq(unitsOfMeasure.isActive, true))
    .orderBy(asc(unitsOfMeasure.displayOrder));
}

export async function getCategoriesHierarchy(options?: {
  includeInactive?: boolean;
  includeDeleted?: boolean;
}) {
  await ensureDatabaseAndTablesExist();
  const all = await db
    .select()
    .from(categories)
    .orderBy(asc(categories.displayOrder), asc(categories.name));

  let filtered = all;
  if (!options?.includeDeleted) {
    filtered = filtered.filter((c) => !c.isDeleted);
  }
  if (!options?.includeInactive) {
    filtered = filtered.filter((c) => c.isActive);
  }

  const parents = filtered.filter((c) => !c.parentId);
  return parents.map((p) => ({
    ...p,
    subcategories: filtered.filter((c) => c.parentId === p.id),
  }));
}

export async function getCategoryById(categoryId: string) {
  await ensureDatabaseAndTablesExist();
  const [cat] = await db.select().from(categories).where(eq(categories.id, categoryId));
  if (!cat) return null;

  const parentRels = await db
    .select({ parentId: categoryRelationships.parentId })
    .from(categoryRelationships)
    .where(eq(categoryRelationships.childId, categoryId));
  const allParentIds = Array.from(
    new Set([cat.parentId, ...parentRels.map((r) => r.parentId)].filter(Boolean) as string[])
  );
  const parentCategories = allParentIds.length > 0
    ? await db.select().from(categories).where(inArray(categories.id, allParentIds))
    : [];

  const childRels = await db
    .select({ childId: categoryRelationships.childId })
    .from(categoryRelationships)
    .where(eq(categoryRelationships.parentId, categoryId));
  const childIdsFromRel = childRels.map((r) => r.childId);

  const directSubs = await db.select().from(categories).where(eq(categories.parentId, categoryId));
  const relSubs = childIdsFromRel.length > 0
    ? await db.select().from(categories).where(inArray(categories.id, childIdsFromRel))
    : [];

  const subMap = new Map<string, typeof directSubs[0]>();
  [...directSubs, ...relSubs].forEach((s) => {
    if (!s.isDeleted) subMap.set(s.id, s);
  });
  const subcategories = Array.from(subMap.values()).sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
  );

  const prodRels = await db
    .select({ productId: productCategories.productId })
    .from(productCategories)
    .where(eq(productCategories.categoryId, categoryId));
  const prodIdsFromRel = prodRels.map((r) => r.productId);

  const directProds = await db
    .select()
    .from(products)
    .where(or(eq(products.categoryId, categoryId), eq(products.subcategoryId, categoryId)));
  const relProds = prodIdsFromRel.length > 0
    ? await db.select().from(products).where(inArray(products.id, prodIdsFromRel))
    : [];

  const prodMap = new Map<string, typeof directProds[0]>();
  [...directProds, ...relProds].forEach((p) => prodMap.set(p.id, p));
  const prods = Array.from(prodMap.values());

  return {
    ...cat,
    parent: parentCategories[0] || null,
    parentCategories,
    parentIds: allParentIds,
    subcategories,
    products: prods,
    productCount: prods.length,
  };
}

export async function getCategoryActivities(categoryId: string) {
  await ensureDatabaseAndTablesExist();
  return db
    .select()
    .from(categoryActivities)
    .where(eq(categoryActivities.categoryId, categoryId))
    .orderBy(desc(categoryActivities.createdAt));
}

export async function getAllCategoryActivities(limit = 60) {
  await ensureDatabaseAndTablesExist();
  return db
    .select({
      id: categoryActivities.id,
      categoryId: categoryActivities.categoryId,
      actionType: categoryActivities.actionType,
      fieldName: categoryActivities.fieldName,
      oldValue: categoryActivities.oldValue,
      newValue: categoryActivities.newValue,
      description: categoryActivities.description,
      performedByName: categoryActivities.performedByName,
      createdAt: categoryActivities.createdAt,
      categoryName: categories.name,
      categoryIcon: categories.icon,
    })
    .from(categoryActivities)
    .innerJoin(categories, eq(categoryActivities.categoryId, categories.id))
    .orderBy(desc(categoryActivities.createdAt))
    .limit(limit);
}
