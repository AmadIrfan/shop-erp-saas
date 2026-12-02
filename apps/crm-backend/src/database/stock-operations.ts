import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  categories,
  productActivities,
  productLocationStock,
  products,
  stockLocations,
  unitsOfMeasure,
} from "./schema";

export async function transferStock(params: {
  productId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  reason: string;
  performedBy: { id?: string; name: string; email?: string; role?: string };
}) {
  await ensureDatabaseAndTablesExist();
  const [fromLs] = await db
    .select()
    .from(productLocationStock)
    .where(and(eq(productLocationStock.productId, params.productId), eq(productLocationStock.locationId, params.fromLocationId)));

  const currentFromQty = fromLs ? fromLs.quantity : 0;
  if (currentFromQty < params.quantity) {
    throw new Error(`Insufficient stock: available ${currentFromQty}, requested ${params.quantity}`);
  }

  await db.update(productLocationStock).set({ quantity: currentFromQty - params.quantity, updatedAt: new Date() }).where(eq(productLocationStock.id, fromLs.id));

  const [toLs] = await db
    .select()
    .from(productLocationStock)
    .where(and(eq(productLocationStock.productId, params.productId), eq(productLocationStock.locationId, params.toLocationId)));

  if (toLs) {
    await db.update(productLocationStock).set({ quantity: toLs.quantity + params.quantity, updatedAt: new Date() }).where(eq(productLocationStock.id, toLs.id));
  } else {
    await db.insert(productLocationStock).values({ productId: params.productId, locationId: params.toLocationId, quantity: params.quantity });
  }

  await db.insert(productActivities).values({
    productId: params.productId,
    actionType: "TRANSFER",
    reason: params.reason || "Inter-warehouse transfer",
    notes: `Transferred ${params.quantity} units from location ${params.fromLocationId} to ${params.toLocationId}`,
    performedById: params.performedBy.id,
    performedByName: params.performedBy.name,
    performedByRole: params.performedBy.role || "ADMIN",
    performedByEmail: params.performedBy.email,
    source: "MANUAL",
  });

  return { success: true };
}

export async function restockProduct(params: {
  productId: string;
  locationId: string;
  quantity: number;
  reason: string;
  notes?: string;
  performedBy: { id?: string; name: string; email?: string; role?: string };
}) {
  await ensureDatabaseAndTablesExist();
  if (params.quantity <= 0) throw new Error("Restock quantity must be greater than zero.");

  const [product] = await db.select().from(products).where(eq(products.id, params.productId));
  if (!product) throw new Error("Product not found.");

  const [locRow] = await db
    .select()
    .from(productLocationStock)
    .where(and(eq(productLocationStock.productId, params.productId), eq(productLocationStock.locationId, params.locationId)));

  const prevLocQty = locRow?.quantity ?? 0;
  const nextLocQty = prevLocQty + params.quantity;
  if (locRow) {
    await db.update(productLocationStock).set({ quantity: nextLocQty, updatedAt: new Date() }).where(eq(productLocationStock.id, locRow.id));
  } else {
    await db.insert(productLocationStock).values({ productId: params.productId, locationId: params.locationId, quantity: nextLocQty });
  }

  const [sumRow] = await db
    .select({ total: sql<number>`coalesce(sum(${productLocationStock.quantity}), 0)::int` })
    .from(productLocationStock)
    .where(eq(productLocationStock.productId, params.productId));

  const nextTotalStock = Math.max(sumRow?.total ?? 0, product.stockQuantity + params.quantity);
  await db.update(products).set({ stockQuantity: nextTotalStock, updatedAt: new Date() }).where(eq(products.id, params.productId));

  await db.insert(productActivities).values({
    productId: params.productId,
    actionType: "RESTOCK",
    fieldName: "stockQuantity",
    oldValue: String(product.stockQuantity),
    newValue: String(nextTotalStock),
    reason: params.reason || "Stock replenishment",
    notes: params.notes || `Added ${params.quantity} units at location ${params.locationId}`,
    performedById: params.performedBy.id,
    performedByName: params.performedBy.name,
    performedByRole: params.performedBy.role || "ADMIN",
    performedByEmail: params.performedBy.email,
    source: "MANUAL",
  });

  return { success: true, newTotalStock: nextTotalStock };
}

export async function getLowStockReport(params?: { locationId?: string; includeZeroOnly?: boolean }) {
  await ensureDatabaseAndTablesExist();
  const [locations, productRows, locStockRows] = await Promise.all([
    db.select().from(stockLocations).where(eq(stockLocations.isActive, true)).orderBy(asc(stockLocations.displayOrder), asc(stockLocations.createdAt)),
    db
      .select({
        id: products.id,
        name: products.name,
        sku: products.sku,
        barcode: products.barcode,
        stockQuantity: products.stockQuantity,
        minStockThreshold: products.minStockThreshold,
        costPrice: products.costPrice,
        price: products.price,
        supplierName: products.supplierName,
        categoryId: products.categoryId,
        categoryName: categories.name,
        unitSymbol: unitsOfMeasure.symbol,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .leftJoin(unitsOfMeasure, eq(products.primaryUnitId, unitsOfMeasure.id))
      .where(eq(products.isActive, true))
      .orderBy(asc(products.stockQuantity), asc(products.name)),
    db.select().from(productLocationStock),
  ]);

  const stockByProduct = new Map<string, Map<string, number>>();
  for (const r of locStockRows) {
    if (!stockByProduct.has(r.productId)) stockByProduct.set(r.productId, new Map());
    stockByProduct.get(r.productId)!.set(r.locationId, r.quantity);
  }

  const defaultLoc = locations.find((l) => l.isDefault) || locations[0];
  const alerted = productRows
    .map((p) => {
      const locMap = stockByProduct.get(p.id) || new Map<string, number>();
      const locationStocks = locations.map((loc) => ({
        locationId: loc.id,
        locationName: loc.name,
        locationType: loc.type,
        isDefault: loc.isDefault,
        quantity: locMap.get(loc.id) ?? 0,
      }));
      const defaultQty = defaultLoc ? (locMap.get(defaultLoc.id) ?? p.stockQuantity) : p.stockQuantity;
      const focusQty = params?.locationId ? (locMap.get(params.locationId) ?? 0) : p.stockQuantity;
      const isGlobalLow = p.stockQuantity <= p.minStockThreshold;
      const isDefaultLow = Boolean(defaultLoc) && defaultQty <= p.minStockThreshold;
      const isMatch = params?.locationId ? focusQty <= p.minStockThreshold : isGlobalLow || isDefaultLow;
      const deficit = Math.max(0, p.minStockThreshold - p.stockQuantity + 1);
      return {
        ...p,
        unitSymbol: p.unitSymbol || "pcs",
        isGlobalLow,
        isDefaultLow,
        deficit,
        locationStocks,
        _isMatch: isMatch,
      };
    })
    .filter((p) => (params?.includeZeroOnly ? p.stockQuantity <= 0 : p._isMatch));

  const outOfStockCount = alerted.filter((p) => p.stockQuantity <= 0).length;
  const totalDeficitUnits = alerted.reduce((s, p) => s + p.deficit, 0);
  const estimatedRestockCost = alerted.reduce((s, p) => s + p.deficit * (Number(p.costPrice) || Number(p.price) || 0), 0);

  return {
    locations,
    products: alerted.map(({ _isMatch: _, ...item }) => item),
    summary: {
      totalAlerts: alerted.length,
      outOfStockCount,
      totalDeficitUnits,
      estimatedRestockCost: estimatedRestockCost.toFixed(2),
    },
  };
}
