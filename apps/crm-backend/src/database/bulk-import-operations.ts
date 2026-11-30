import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { createProduct, updateProduct } from "./catalog-mutations";
import {
  products,
  categories,
  unitsOfMeasure,
  stockLocations,
  type ProductMeasurementItem,
} from "./schema";

const MAX_IMPORT_ROWS = 1000;

const bulkRowSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(200),
  sku: z.string().trim().min(1, "SKU is required").max(80),
  barcode: z.string().trim().max(80).optional().nullable(),
  brand: z.string().trim().max(120).optional().nullable(),
  category: z.string().trim().max(120).optional().nullable(),
  subcategory: z.string().trim().max(120).optional().nullable(),
  primaryUnit: z.string().trim().max(32).optional().nullable(),
  price: z.coerce.number().min(0, "Price must be >= 0"),
  costPrice: z.coerce.number().min(0).optional().nullable(),
  minStockThreshold: z.coerce.number().int().min(0).optional().default(5),
  openingStock: z.coerce.number().int().min(0).optional().default(0),
  allowLooseSale: z.boolean().optional().default(false),
  packConversionFactor: z.coerce.number().positive().optional().nullable(),
  looseUnit: z.string().trim().max(32).optional().nullable(),
  loosePrice: z.coerce.number().min(0).optional().nullable(),
  length: z.string().trim().max(32).optional().nullable(),
  lengthUnit: z.string().trim().max(16).optional().nullable(),
  width: z.string().trim().max(32).optional().nullable(),
  widthUnit: z.string().trim().max(16).optional().nullable(),
  weight: z.string().trim().max(32).optional().nullable(),
  weightUnit: z.string().trim().max(16).optional().nullable(),
  imageUrl: z.string().trim().max(2048).optional().nullable(),
});

export interface BulkImportInput {
  rows: Array<Record<string, unknown>>;
  autoCreateCategories?: boolean;
  duplicateMode?: "skip" | "update";
  performedBy?: { id?: string; name: string; email?: string };
}

export interface BulkImportResult {
  created: number;
  updated: number;
  skipped: number;
  categoriesCreated: number;
  errors: Array<{ row: number; sku: string; message: string }>;
}

function toSlug(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `cat-${Date.now()}`;
}

function isSafeImageUrl(url?: string | null): boolean {
  if (!url) return false;
  return /^https?:\/\//i.test(url) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(url);
}

export async function bulkImportProducts(input: BulkImportInput): Promise<BulkImportResult> {
  await ensureDatabaseAndTablesExist();
  if (!Array.isArray(input.rows) || input.rows.length === 0) {
    throw new Error("CSV contains no product rows to import.");
  }
  if (input.rows.length > MAX_IMPORT_ROWS) {
    throw new Error(`Maximum ${MAX_IMPORT_ROWS} rows allowed per import batch.`);
  }

  const autoCreateCats = input.autoCreateCategories !== false;
  const duplicateMode = input.duplicateMode === "update" ? "update" : "skip";
  const actor = input.performedBy || { name: "CSV Bulk Importer" };

  const [allCats, allUnits, allLocs, existingProds] = await Promise.all([
    db.select().from(categories),
    db.select().from(unitsOfMeasure),
    db.select().from(stockLocations).where(eq(stockLocations.isActive, true)),
    db.select({ id: products.id, sku: products.sku }).from(products),
  ]);

  const catByName = new Map(allCats.map((c) => [`${c.parentId || "root"}:${c.name.toLowerCase()}`, c]));
  const skuToId = new Map(existingProds.map((p) => [p.sku.toUpperCase(), p.id]));
  const defaultLoc = allLocs.find((l) => l.isDefault) || allLocs[0];
  const defaultUnit = allUnits.find((u) => u.code === "PCS") || allUnits[0];

  const findUnit = (val?: string | null) => {
    if (!val) return defaultUnit;
    const key = val.trim().toLowerCase();
    return allUnits.find((u) => u.code.toLowerCase() === key || u.symbol.toLowerCase() === key) || defaultUnit;
  };

  let created = 0, updated = 0, skipped = 0, categoriesCreated = 0;
  const errors: Array<{ row: number; sku: string; message: string }> = [];

  for (let i = 0; i < input.rows.length; i++) {
    const parsed = bulkRowSchema.safeParse(input.rows[i]);
    if (!parsed.success) {
      errors.push({ row: i + 2, sku: String(input.rows[i]?.sku || ""), message: parsed.error.issues[0]?.message || "Invalid row" });
      skipped++;
      continue;
    }

    const r = parsed.data;
    const sku = r.sku.toUpperCase();
    const existingId = skuToId.get(sku);
    if (existingId && duplicateMode === "skip") {
      skipped++;
      continue;
    }

    let parentCatId: string | null = null;
    let subCatId: string | null = null;
    if (r.category) {
      const key = `root:${r.category.toLowerCase()}`;
      let cat = catByName.get(key);
      if (!cat && autoCreateCats) {
        const [inserted] = await db.insert(categories).values({ name: r.category, slug: `${toSlug(r.category)}-${Date.now().toString(36).slice(-3)}`, icon: "category" }).returning();
        cat = inserted;
        catByName.set(key, cat);
        categoriesCreated++;
      }
      parentCatId = cat?.id || null;
    }
    if (r.subcategory && parentCatId) {
      const subKey = `${parentCatId}:${r.subcategory.toLowerCase()}`;
      let sub = catByName.get(subKey);
      if (!sub && autoCreateCats) {
        const [inserted] = await db.insert(categories).values({ name: r.subcategory, slug: `${toSlug(r.subcategory)}-${Date.now().toString(36).slice(-3)}`, parentId: parentCatId, icon: "subdirectory_arrow_right" }).returning();
        sub = inserted;
        catByName.set(subKey, sub);
        categoriesCreated++;
      }
      subCatId = sub?.id || null;
    }

    const pUnit = findUnit(r.primaryUnit);
    const lUnit = r.allowLooseSale ? findUnit(r.looseUnit) : undefined;
    const measurements: ProductMeasurementItem[] = [];
    if (r.length) measurements.push({ id: "slot-length", attribute: "Length", value: r.length, unitCode: (r.lengthUnit || "FT").toUpperCase(), unitSymbol: (r.lengthUnit || "ft").toLowerCase() });
    if (r.width) measurements.push({ id: "slot-width", attribute: "Width", value: r.width, unitCode: (r.widthUnit || r.lengthUnit || "FT").toUpperCase(), unitSymbol: (r.widthUnit || r.lengthUnit || "ft").toLowerCase() });
    if (r.weight) measurements.push({ id: "slot-weight", attribute: "Weight", value: r.weight, unitCode: (r.weightUnit || "KG").toUpperCase(), unitSymbol: (r.weightUnit || "kg").toLowerCase() });

    const images = isSafeImageUrl(r.imageUrl) ? [{ id: "img-1", url: r.imageUrl as string, alt: r.name, isPrimary: true }] : [];
    const catIds = [parentCatId, subCatId].filter(Boolean) as string[];
    const locStocks = defaultLoc && r.openingStock > 0 ? [{ locationId: defaultLoc.id, quantity: r.openingStock }] : [];

    try {
      if (existingId) {
        await updateProduct({
          productId: existingId,
          data: {
            name: r.name, barcode: r.barcode || null, brand: r.brand || null,
            categoryId: parentCatId, subcategoryId: subCatId, primaryUnitId: pUnit?.id || null,
            secondaryUnitId: lUnit?.id || null, allowLooseSale: r.allowLooseSale,
            packConversionFactor: r.packConversionFactor ? String(r.packConversionFactor) : null,
            loosePrice: r.loosePrice !== null && r.loosePrice !== undefined ? String(r.loosePrice) : null,
            price: r.price.toFixed(2), costPrice: r.costPrice !== null && r.costPrice !== undefined ? r.costPrice.toFixed(2) : null,
            minStockThreshold: r.minStockThreshold,
          },
          images,
          categoryIds: catIds, primaryCategoryId: parentCatId || undefined,
          specifications: {}, measurements, locationStocks: locStocks, reason: "CSV Bulk Update", performedBy: actor,
        });
        updated++;
      } else {
        const createdProd = await createProduct({
          product: {
            name: r.name, sku, barcode: r.barcode || null, brand: r.brand || null,
            categoryId: parentCatId, subcategoryId: subCatId, primaryUnitId: pUnit?.id || null,
            secondaryUnitId: lUnit?.id || null, unit: pUnit?.code || "PCS", allowLooseSale: r.allowLooseSale,
            packConversionFactor: r.packConversionFactor ? String(r.packConversionFactor) : null,
            loosePrice: r.loosePrice !== null && r.loosePrice !== undefined ? String(r.loosePrice) : null,
            price: r.price.toFixed(2), costPrice: r.costPrice !== null && r.costPrice !== undefined ? r.costPrice.toFixed(2) : null,
            minStockThreshold: r.minStockThreshold,
          },
          images,
          categoryIds: catIds, primaryCategoryId: parentCatId || undefined,
          specifications: {}, measurements, locationStocks: locStocks, performedBy: actor,
        });
        skuToId.set(sku, createdProd.id);
        created++;
      }
    } catch (err) {
      errors.push({ row: i + 2, sku, message: err instanceof Error ? err.message : "Failed to save row" });
      skipped++;
    }
  }

  return { created, updated, skipped, categoriesCreated, errors };
}
