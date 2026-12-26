import { desc, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  purchaseOrderItems,
  purchaseOrders,
  stockLocations,
  supplierLedger,
  suppliers,
} from "./schema";

export async function getSupplierDetail(supplierId: string) {
  await ensureDatabaseAndTablesExist();
  const [sup] = await db.select().from(suppliers).where(eq(suppliers.id, supplierId)).limit(1);
  if (!sup) return null;

  const [pos, items, ledger, locs] = await Promise.all([
    db.select().from(purchaseOrders).where(eq(purchaseOrders.supplierId, supplierId)).orderBy(desc(purchaseOrders.createdAt)),
    db.select().from(purchaseOrderItems),
    db.select().from(supplierLedger).where(eq(supplierLedger.supplierId, supplierId)).orderBy(desc(supplierLedger.createdAt)),
    db.select().from(stockLocations),
  ]);

  const locMap = new Map(locs.map((l) => [l.id, l.name]));
  const poMap = new Map(pos.map((p) => [p.id, p.poNumber]));

  return {
    supplier: sup,
    purchaseOrders: pos.map((po) => ({
      ...po,
      supplierName: sup.name,
      storeName: po.storeLocationId ? locMap.get(po.storeLocationId) || "Store" : "Store",
      items: items.filter((i) => i.purchaseOrderId === po.id),
    })),
    ledger: ledger.map((entry) => ({
      ...entry,
      poNumber: entry.purchaseOrderId ? poMap.get(entry.purchaseOrderId) || null : null,
    })),
  };
}

export async function disableSupplier(supplierId: string) {
  await ensureDatabaseAndTablesExist();
  const [sup] = await db.select().from(suppliers).where(eq(suppliers.id, supplierId)).limit(1);
  if (!sup) throw new Error("Supplier not found.");
  if (Number(sup.currentPayable) > 0) {
    throw new Error("Cannot disable supplier with an outstanding payable balance.");
  }
  const openPos = await db
    .select()
    .from(purchaseOrders)
    .where(eq(purchaseOrders.supplierId, supplierId));
  if (openPos.some((p) => p.isActive && (p.status === "ORDERED" || p.status === "PARTIAL_RECEIVED"))) {
    throw new Error("Cannot disable supplier while open purchase orders exist.");
  }
  const [updated] = await db
    .update(suppliers)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(suppliers.id, supplierId))
    .returning();
  return updated;
}

export async function cancelPurchaseOrder(poId: string) {
  await ensureDatabaseAndTablesExist();
  return await db.transaction(async (tx) => {
    const [po] = await tx.select().from(purchaseOrders).where(eq(purchaseOrders.id, poId)).limit(1);
    if (!po) throw new Error("Purchase order not found.");
    if (po.status !== "ORDERED") {
      throw new Error("Only unreceived ORDERED purchase orders can be cancelled.");
    }
    const items = await tx.select().from(purchaseOrderItems).where(eq(purchaseOrderItems.purchaseOrderId, po.id));
    if (items.some((i) => Number(i.receivedQty) > 0)) {
      throw new Error("Cannot cancel a purchase order that already has received items.");
    }
    const [updated] = await tx
      .update(purchaseOrders)
      .set({ status: "CANCELLED", balanceDue: "0.00", updatedAt: new Date() })
      .where(eq(purchaseOrders.id, po.id))
      .returning();
    return updated;
  });
}
