import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  productActivities, productLocationStock, products,
  purchaseOrderItems, purchaseOrders, stockLocations, supplierLedger, suppliers,
} from "./schema";

export async function getAllSuppliers() {
  await ensureDatabaseAndTablesExist();
  return await db.select().from(suppliers).where(eq(suppliers.isActive, true)).orderBy(asc(suppliers.name));
}

export async function saveSupplier(input: {
  id?: string; name: string; company?: string; phone?: string; email?: string; taxNumber?: string; address?: string; notes?: string;
}) {
  await ensureDatabaseAndTablesExist();
  const cleanName = input.name.trim();
  if (!cleanName) throw new Error("Supplier name is required.");
  const vals = {
    name: cleanName, company: input.company?.trim() || null, phone: input.phone?.trim() || null,
    email: input.email?.trim() || null, taxNumber: input.taxNumber?.trim() || null,
    address: input.address?.trim() || null, notes: input.notes?.trim() || null, updatedAt: new Date(),
  };
  if (input.id) {
    const [updated] = await db.update(suppliers).set(vals).where(eq(suppliers.id, input.id)).returning();
    return updated;
  }
  const [created] = await db.insert(suppliers).values({ ...vals, isActive: true }).returning();
  return created;
}

export async function getAllPurchaseOrders() {
  await ensureDatabaseAndTablesExist();
  const [pos, allItems, allSups, allLocs] = await Promise.all([
    db.select().from(purchaseOrders).where(eq(purchaseOrders.isActive, true)).orderBy(desc(purchaseOrders.createdAt)),
    db.select().from(purchaseOrderItems),
    db.select().from(suppliers),
    db.select().from(stockLocations),
  ]);
  const supMap = new Map(allSups.map((s) => [s.id, s]));
  const locMap = new Map(allLocs.map((l) => [l.id, l.name]));
  return pos.map((po) => ({
    ...po,
    supplierName: supMap.get(po.supplierId)?.name || "Supplier",
    storeName: po.storeLocationId ? locMap.get(po.storeLocationId) || "Store" : "Store",
    items: allItems.filter((i) => i.purchaseOrderId === po.id),
  }));
}

export async function createPurchaseOrder(input: {
  supplierId: string;
  storeLocationId: string;
  notes?: string;
  items: Array<{ productId: string; productName: string; orderedQty: number; unitCost: number }>;
  performedBy: { name: string };
}) {
  await ensureDatabaseAndTablesExist();
  if (!input.items.length) throw new Error("Add at least one item to the Purchase Order.");
  return await db.transaction(async (tx) => {
    const total = input.items.reduce((s, i) => s + Number(i.orderedQty) * Number(i.unitCost), 0);
    const poNumber = `PO-${Date.now().toString().slice(-8)}`;
    const [po] = await tx.insert(purchaseOrders).values({
      poNumber, supplierId: input.supplierId, storeLocationId: input.storeLocationId,
      status: "ORDERED", total: total.toFixed(2), paidAmount: "0.00", balanceDue: total.toFixed(2),
      notes: input.notes || null, createdByName: input.performedBy.name,
    }).returning();

    await tx.insert(purchaseOrderItems).values(input.items.map((i) => ({
      purchaseOrderId: po.id, productId: i.productId, productName: i.productName,
      orderedQty: Number(i.orderedQty).toFixed(3), receivedQty: "0.000",
      unitCost: Number(i.unitCost).toFixed(2), lineTotal: (Number(i.orderedQty) * Number(i.unitCost)).toFixed(2),
    })));
    return po;
  });
}

export async function receivePurchaseOrder(
  poId: string,
  receivedItems: Array<{ poItemId: string; receiveQty: number }>,
  performedBy: { id?: string; name: string; role?: string },
  updateCostPrice = true
) {
  await ensureDatabaseAndTablesExist();
  return await db.transaction(async (tx) => {
    const [po] = await tx.select().from(purchaseOrders).where(eq(purchaseOrders.id, poId)).limit(1);
    if (!po) throw new Error("Purchase order not found.");
    if (po.status === "CANCELLED" || po.status === "RECEIVED") {
      throw new Error(`Cannot receive items for a ${po.status} purchase order.`);
    }
    const poItems = await tx.select().from(purchaseOrderItems).where(eq(purchaseOrderItems.purchaseOrderId, po.id));

    let receivedValue = 0;
    for (const req of receivedItems) {
      const qty = Number(req.receiveQty) || 0;
      if (qty <= 0) continue;
      const item = poItems.find((i) => i.id === req.poItemId);
      if (!item) continue;
      const nextRec = Math.min(Number(item.orderedQty), Number(item.receivedQty) + qty);
      const delta = nextRec - Number(item.receivedQty);
      if (delta <= 0) continue;
      receivedValue += delta * Number(item.unitCost);
      await tx.update(purchaseOrderItems).set({ receivedQty: nextRec.toFixed(3) }).where(eq(purchaseOrderItems.id, item.id));

      const [prod] = await tx.select().from(products).where(eq(products.id, item.productId));
      if (prod && po.storeLocationId) {
        const [locStock] = await tx.select().from(productLocationStock).where(and(eq(productLocationStock.productId, prod.id), eq(productLocationStock.locationId, po.storeLocationId)));
        const prevQty = locStock?.quantity ?? 0;
        const addInt = Math.ceil(delta);
        if (locStock) await tx.update(productLocationStock).set({ quantity: prevQty + addInt, updatedAt: new Date() }).where(eq(productLocationStock.id, locStock.id));
        else await tx.insert(productLocationStock).values({ productId: prod.id, locationId: po.storeLocationId, quantity: addInt });
        await tx.update(products).set({
          stockQuantity: prod.stockQuantity + addInt,
          ...(updateCostPrice ? { costPrice: item.unitCost } : {}),
          updatedAt: new Date(),
        }).where(eq(products.id, prod.id));
        await tx.insert(productActivities).values({
          productId: prod.id, actionType: "RESTOCK", fieldName: "stockQuantity", oldValue: String(prevQty), newValue: String(prevQty + addInt),
          reason: `PO Receive ${po.poNumber}`, performedById: performedBy.id, performedByName: performedBy.name, performedByRole: performedBy.role || "ADMIN", source: "MANUAL",
        });
      }
    }

    const updatedItems = await tx.select().from(purchaseOrderItems).where(eq(purchaseOrderItems.purchaseOrderId, po.id));
    const allReceived = updatedItems.every((i) => Number(i.receivedQty) >= Number(i.orderedQty));
    const anyReceived = updatedItems.some((i) => Number(i.receivedQty) > 0);
    const nextStatus = allReceived ? "RECEIVED" : anyReceived ? "PARTIAL_RECEIVED" : po.status;
    await tx.update(purchaseOrders).set({ status: nextStatus, updatedAt: new Date() }).where(eq(purchaseOrders.id, po.id));

    if (receivedValue > 0) {
      const [sup] = await tx.select().from(suppliers).where(eq(suppliers.id, po.supplierId));
      const nextPayable = (Number(sup?.currentPayable) || 0) + receivedValue;
      await tx.update(suppliers).set({ currentPayable: nextPayable.toFixed(2), updatedAt: new Date() }).where(eq(suppliers.id, po.supplierId));
      await tx.insert(supplierLedger).values({
        supplierId: po.supplierId, purchaseOrderId: po.id, transactionType: "BILL",
        amount: receivedValue.toFixed(2), runningPayable: nextPayable.toFixed(2), notes: `Received goods for ${po.poNumber}`,
      });
    }
    return { id: po.id, status: nextStatus };
  });
}

export async function recordSupplierPayment(
  supplierId: string,
  amount: number,
  paymentMethod: string,
  notes?: string,
  purchaseOrderId?: string
) {
  await ensureDatabaseAndTablesExist();
  return await db.transaction(async (tx) => {
    const [sup] = await tx.select().from(suppliers).where(eq(suppliers.id, supplierId));
    if (!sup) throw new Error("Supplier not found.");
    const payAmt = Math.max(0, Number(amount) || 0);
    if (payAmt <= 0) throw new Error("Payment amount must be greater than zero.");
    const nextPayable = Math.max(0, (Number(sup.currentPayable) || 0) - payAmt);
    await tx.update(suppliers).set({ currentPayable: nextPayable.toFixed(2), updatedAt: new Date() }).where(eq(suppliers.id, supplierId));

    let remainingToAllocate = payAmt;
    if (purchaseOrderId) {
      const [po] = await tx.select().from(purchaseOrders).where(eq(purchaseOrders.id, purchaseOrderId)).limit(1);
      if (po && po.supplierId === supplierId) {
        const due = Math.max(0, Number(po.balanceDue) || 0);
        const applied = Math.min(remainingToAllocate, due);
        const nextPaid = (Number(po.paidAmount) || 0) + applied;
        const nextDue = Math.max(0, (Number(po.total) || 0) - nextPaid);
        await tx.update(purchaseOrders).set({ paidAmount: nextPaid.toFixed(2), balanceDue: nextDue.toFixed(2), updatedAt: new Date() }).where(eq(purchaseOrders.id, po.id));
      }
    } else {
      const openPos = await tx.select().from(purchaseOrders).where(eq(purchaseOrders.supplierId, supplierId)).orderBy(asc(purchaseOrders.createdAt));
      for (const po of openPos) {
        if (remainingToAllocate <= 0) break;
        if (po.status === "CANCELLED") continue;
        const due = Math.max(0, Number(po.balanceDue) || 0);
        if (due <= 0) continue;
        const applied = Math.min(remainingToAllocate, due);
        const nextPaid = (Number(po.paidAmount) || 0) + applied;
        const nextDue = Math.max(0, (Number(po.total) || 0) - nextPaid);
        await tx.update(purchaseOrders).set({ paidAmount: nextPaid.toFixed(2), balanceDue: nextDue.toFixed(2), updatedAt: new Date() }).where(eq(purchaseOrders.id, po.id));
        remainingToAllocate -= applied;
      }
    }

    const [entry] = await tx.insert(supplierLedger).values({
      supplierId, purchaseOrderId: purchaseOrderId || null, transactionType: "PAYMENT", amount: payAmt.toFixed(2),
      runningPayable: nextPayable.toFixed(2), paymentMethod, notes: notes || "Supplier payment",
    }).returning();
    return entry;
  });
}
