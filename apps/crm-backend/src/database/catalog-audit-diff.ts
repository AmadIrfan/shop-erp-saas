import { eq } from "drizzle-orm";
import { db } from "./index";
import {
  productLocationStock,
  stockLocations,
  type Product,
  type ProductSpecification,
} from "./schema";

export interface AuditDiffEntry {
  fieldName: string;
  oldValue: string;
  newValue: string;
  actionType: string;
}

const TRACKED_PRODUCT_FIELDS: Array<keyof Product> = [
  "name", "sku", "barcode", "description", "brand", "supplierName",
  "price", "costPrice", "taxRate", "minStockThreshold",
  "categoryId", "subcategoryId", "primaryUnitId",
  "allowLooseSale", "secondaryUnitId", "packConversionFactor", "loosePrice",
];

export function collectProductFieldDiffs(
  existing: Product,
  incoming: Partial<Record<keyof Product, unknown>>
): AuditDiffEntry[] {
  const entries: AuditDiffEntry[] = [];
  for (const field of TRACKED_PRODUCT_FIELDS) {
    if (incoming[field] !== undefined) {
      const oldVal = String(existing[field] ?? "");
      const newVal = String(incoming[field] ?? "");
      if (oldVal !== newVal) {
        let actionType = "DETAIL_UPDATE";
        if (field === "price") actionType = "PRICE_UPDATE";
        if (field === "costPrice") actionType = "COST_UPDATE";
        entries.push({
          fieldName: field,
          oldValue: oldVal || "—",
          newValue: newVal || "—",
          actionType,
        });
      }
    }
  }
  return entries;
}

export function collectSpecFieldDiffs(
  existingSpec: ProductSpecification | undefined,
  incomingSpec: Partial<Pick<ProductSpecification, "dimensionLabel" | "densityOrGrade" | "colorOrFinish">>
): AuditDiffEntry[] {
  const entries: AuditDiffEntry[] = [];
  const specFields: Array<keyof typeof incomingSpec> = [
    "dimensionLabel",
    "densityOrGrade",
    "colorOrFinish",
  ];
  for (const sf of specFields) {
    if (incomingSpec[sf] !== undefined) {
      const oldVal = String(existingSpec?.[sf] ?? "");
      const newVal = String(incomingSpec[sf] ?? "");
      if (oldVal !== newVal) {
        entries.push({
          fieldName: sf,
          oldValue: oldVal || "—",
          newValue: newVal || "—",
          actionType: "DETAIL_UPDATE",
        });
      }
    }
  }
  return entries;
}

export async function syncProductLocationStocks(
  productId: string,
  locationStocks: Array<{ locationId: string; quantity: number }>
): Promise<AuditDiffEntry[]> {
  const entries: AuditDiffEntry[] = [];
  const storeNameMap = new Map((await db.select().from(stockLocations)).map((s) => [s.id, s.name]));
  const existingRows = await db.select().from(productLocationStock).where(eq(productLocationStock.productId, productId));
  const existingMap = new Map(existingRows.map((r) => [r.locationId, r]));
  const incomingIds = new Set(locationStocks.map((ls) => ls.locationId));

  for (const oldRow of existingRows) {
    if (!incomingIds.has(oldRow.locationId)) {
      if (oldRow.quantity !== 0) {
        entries.push({
          fieldName: `store:${storeNameMap.get(oldRow.locationId) || oldRow.locationId}`,
          oldValue: String(oldRow.quantity),
          newValue: "0 (Removed)",
          actionType: "STOCK_ADJUSTMENT",
        });
      }
      await db.delete(productLocationStock).where(eq(productLocationStock.id, oldRow.id));
    }
  }

  for (const ls of locationStocks) {
    const nextQty = Number(ls.quantity) || 0;
    const existingLs = existingMap.get(ls.locationId);
    const prevQty = existingLs ? existingLs.quantity : 0;
    if (prevQty !== nextQty) {
      entries.push({
        fieldName: `store:${storeNameMap.get(ls.locationId) || ls.locationId}`,
        oldValue: String(prevQty),
        newValue: String(nextQty),
        actionType: "STOCK_ADJUSTMENT",
      });
    }
    if (existingLs) {
      await db.update(productLocationStock).set({ quantity: nextQty, updatedAt: new Date() }).where(eq(productLocationStock.id, existingLs.id));
    } else {
      await db.insert(productLocationStock).values({ productId, locationId: ls.locationId, quantity: nextQty });
    }
  }

  return entries;
}
