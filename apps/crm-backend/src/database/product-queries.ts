import { eq, desc, asc } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  products,
  categories,
  unitsOfMeasure,
  productSpecifications,
  productImages,
  productMeasurements,
  productActivities,
  productLocationStock,
  productCategories,
  stockLocations,
} from "./schema";

export interface ProductFilterOptions {
  query?: string;
  categoryId?: string;
  subcategoryId?: string;
}

export async function getProducts(options: ProductFilterOptions = {}) {
  await ensureDatabaseAndTablesExist();

  const baseQuery = db.select().from(products).where(eq(products.isActive, true));
  const rows = await baseQuery.orderBy(desc(products.createdAt));

  const allCategories = await db.select().from(categories);
  const catMap = new Map(allCategories.map((c) => [c.id, c]));

  let filtered = rows;
  if (options.categoryId) {
    filtered = filtered.filter((p) => p.categoryId === options.categoryId);
  }
  if (options.subcategoryId) {
    filtered = filtered.filter((p) => p.subcategoryId === options.subcategoryId);
  }
  if (options.query && options.query.trim()) {
    const q = options.query.toLowerCase().trim();
    filtered = filtered.filter((p) => {
      if (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      ) return true;
      const cat = p.categoryId ? catMap.get(p.categoryId) : undefined;
      const sub = p.subcategoryId ? catMap.get(p.subcategoryId) : undefined;
      if (cat?.name.toLowerCase().includes(q) || sub?.name.toLowerCase().includes(q)) return true;
      if (cat?.searchKeywords?.some((k) => k.toLowerCase().includes(q))) return true;
      return Boolean(sub?.searchKeywords?.some((k) => k.toLowerCase().includes(q)));
    });
  }

  const allUnits = await db.select().from(unitsOfMeasure);
  const unitMap = new Map(allUnits.map((u) => [u.id, u]));

  const allSpecs = await db.select().from(productSpecifications);
  const specMap = new Map(allSpecs.map((s) => [s.productId, s]));

  const allImages = await db.select().from(productImages).orderBy(asc(productImages.displayOrder));
  const allMeasurements = await db.select().from(productMeasurements).orderBy(asc(productMeasurements.displayOrder));

  const allProdCats = await db.select().from(productCategories);

  const allLocationStocks = await db
    .select({
      id: productLocationStock.id,
      productId: productLocationStock.productId,
      locationId: productLocationStock.locationId,
      quantity: productLocationStock.quantity,
      locationName: stockLocations.name,
      locationCode: stockLocations.code,
      locationType: stockLocations.type,
    })
    .from(productLocationStock)
    .innerJoin(stockLocations, eq(productLocationStock.locationId, stockLocations.id));

  return filtered.map((prod) => {
    const assignedCats = allProdCats.filter((pc) => pc.productId === prod.id);
    const multiCategories = assignedCats.map((pc) => {
      const c = catMap.get(pc.categoryId);
      return {
        id: pc.categoryId,
        name: c?.name || "Category",
        slug: c?.slug || "",
        icon: c?.icon || "category",
        colorBadge: c?.colorBadge || "#4f46e5",
        isPrimary: pc.isPrimary,
        isSubcategory: Boolean(c?.parentId),
      };
    });

    const spec = specMap.get(prod.id);
    const prodMeasurements = allMeasurements.filter((m) => m.productId === prod.id);
    const prodImages = allImages.filter((img) => img.productId === prod.id);

    return {
      ...prod,
      images: prodImages,
      category: prod.categoryId ? catMap.get(prod.categoryId) : undefined,
      subcategory: prod.subcategoryId ? catMap.get(prod.subcategoryId) : undefined,
      categories: multiCategories,
      categoryIds: multiCategories.map((c) => c.id),
      primaryUnit: prod.primaryUnitId ? unitMap.get(prod.primaryUnitId) : undefined,
      secondaryUnit: prod.secondaryUnitId ? unitMap.get(prod.secondaryUnitId) : undefined,
      specifications: spec
        ? { ...spec, measurements: prodMeasurements }
        : prodMeasurements.length > 0
          ? { productId: prod.id, measurements: prodMeasurements }
          : undefined,
      locations: allLocationStocks.filter((ls) => ls.productId === prod.id),
    };
  });
}

export async function getProductById(productId: string) {
  await ensureDatabaseAndTablesExist();
  const prods = await getProducts();
  return prods.find((p) => p.id === productId) || null;
}

export async function getProductActivities(productId: string) {
  await ensureDatabaseAndTablesExist();
  return db
    .select()
    .from(productActivities)
    .where(eq(productActivities.productId, productId))
    .orderBy(desc(productActivities.createdAt));
}

