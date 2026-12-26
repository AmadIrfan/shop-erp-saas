import { and, desc, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { syncInvoiceBalanceAndActivityTx } from "./pos-partial-ledger";
import {
  auditLogs, orderItems, orders, productActivities,
  productLocationStock, products, salesReturnItems, salesReturns,
} from "./schema";

export interface SalesReturnInput {
  orderId: string;
  refundMethod: "CASH" | "CUSTOMER_CREDIT";
  reason?: string;
  items: Array<{ orderItemId: string; quantity: number }>;
  performedBy: { id?: string; name: string; role?: string; email?: string };
}

export async function createSalesReturn(input: SalesReturnInput) {
  await ensureDatabaseAndTablesExist();
  if (!input.items.length) throw new Error("Select at least one item to return.");

  return await db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, input.orderId)).limit(1);
    if (!order) throw new Error("Original invoice not found.");
    if (order.status === "VOID" || order.status === "HOLD") {
      throw new Error("Cannot process returns for a voided or draft invoice.");
    }
    if (input.refundMethod === "CUSTOMER_CREDIT" && !order.customerId) {
      throw new Error("A linked customer is required to issue Customer Account Credit.");
    }

    const origItems = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    const existingReturns = await tx.select().from(salesReturns).where(eq(salesReturns.originalOrderId, order.id));
    const priorReturnItems = existingReturns.length
      ? (await Promise.all(existingReturns.map((r) => tx.select().from(salesReturnItems).where(eq(salesReturnItems.returnId, r.id))))).flat()
      : [];

    const returnedMap = new Map<string, number>();
    for (const pri of priorReturnItems) {
      if (pri.orderItemId) returnedMap.set(pri.orderItemId, (returnedMap.get(pri.orderItemId) || 0) + (Number(pri.quantity) || 0));
    }

    let totalRefund = 0;
    const prepared = input.items
      .filter((i) => Number(i.quantity) > 0)
      .map((reqItem) => {
        const orig = origItems.find((o) => o.id === reqItem.orderItemId);
        if (!orig) throw new Error("Referenced invoice line item not found.");
        const already = returnedMap.get(orig.id) || 0;
        const maxAllowed = Math.max(0, Number(orig.quantity) - already);
        const qty = Number(reqItem.quantity);
        if (qty > maxAllowed + 0.001) {
          throw new Error(`Cannot return ${qty} of "${orig.productName}". Max remaining: ${maxAllowed}.`);
        }
        const unitPrice = Number(orig.unitPrice) || 0;
        const lineRefund = Number((qty * unitPrice).toFixed(2));
        totalRefund += lineRefund;
        return { orig, qty, unitPrice, lineRefund };
      });

    if (!prepared.length || totalRefund <= 0) throw new Error("Return quantity must be greater than zero.");

    const returnNumber = `RET-${Date.now().toString().slice(-8)}`;
    const [savedReturn] = await tx
      .insert(salesReturns)
      .values({
        returnNumber,
        originalOrderId: order.id,
        customerId: order.customerId,
        storeLocationId: order.storeLocationId,
        refundMethod: input.refundMethod,
        totalRefund: totalRefund.toFixed(2),
        reason: input.reason || "Customer return",
        performedById: input.performedBy.id,
        performedByName: input.performedBy.name,
      })
      .returning();

    await tx.insert(salesReturnItems).values(
      prepared.map((p) => ({
        returnId: savedReturn.id,
        orderItemId: p.orig.id,
        productId: p.orig.productId,
        productName: p.orig.productName,
        quantity: p.qty.toFixed(3),
        unitPrice: p.unitPrice.toFixed(2),
        lineRefund: p.lineRefund.toFixed(2),
      }))
    );

    if (order.storeLocationId) {
      for (const p of prepared) {
        if (!p.orig.productId) continue;
        const [prod] = await tx.select().from(products).where(eq(products.id, p.orig.productId));
        if (!prod) continue;
        const factor = p.orig.unitType === "LOOSE" && Number(prod.packConversionFactor) > 0 ? Number(prod.packConversionFactor) : 1;
        const restoreUnits = Math.ceil(p.qty / factor);
        const [locStock] = await tx
          .select()
          .from(productLocationStock)
          .where(and(eq(productLocationStock.productId, prod.id), eq(productLocationStock.locationId, order.storeLocationId)));
        const prevQty = locStock?.quantity ?? 0;
        if (locStock) {
          await tx.update(productLocationStock).set({ quantity: prevQty + restoreUnits, updatedAt: new Date() }).where(eq(productLocationStock.id, locStock.id));
        }
        await tx.update(products).set({ stockQuantity: prod.stockQuantity + restoreUnits, updatedAt: new Date() }).where(eq(products.id, prod.id));
        await tx.insert(productActivities).values({
          productId: prod.id,
          actionType: "RETURN",
          fieldName: "stockQuantity",
          oldValue: String(prevQty),
          newValue: String(prevQty + restoreUnits),
          reason: `Sales Return ${returnNumber}`,
          notes: input.reason || `Returned from Invoice #${order.orderNumber}`,
          performedById: input.performedBy.id,
          performedByName: input.performedBy.name,
          performedByRole: input.performedBy.role || "ADMIN",
          performedByEmail: input.performedBy.email,
          source: "POS",
        });
      }
    }

    if (input.refundMethod === "CUSTOMER_CREDIT" && order.customerId) {
      await syncInvoiceBalanceAndActivityTx(tx, {
        customerId: order.customerId,
        orderId: order.id,
        orderNumber: order.orderNumber,
        transactionType: "CREDIT",
        amount: totalRefund,
        paymentMethod: "CREDIT_NOTE",
        actionType: "SALES_RETURN",
        notes: `Credit Note ${returnNumber} for Invoice #${order.orderNumber}`,
        source: "POS",
        performedBy: input.performedBy,
      });
    }

    const totalSoldQty = origItems.reduce((s, i) => s + (Number(i.quantity) || 0), 0);
    const prevReturnedQty = priorReturnItems.reduce((s, i) => s + (Number(i.quantity) || 0), 0);
    const nowReturnedQty = prepared.reduce((s, p) => s + p.qty, 0);
    const isFullReturn = prevReturnedQty + nowReturnedQty + 0.001 >= totalSoldQty;
    const curBalance = Number(order.balanceDue) || 0;
    const nextBalance = Math.max(0, curBalance - totalRefund);

    await tx
      .update(orders)
      .set({
        status: isFullReturn ? "RETURNED" : "PARTIALLY_RETURNED",
        balanceDue: nextBalance.toFixed(2),
        paymentStatus: nextBalance <= 0.01 && order.paymentStatus !== "PAID" ? "PAID" : order.paymentStatus,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, order.id));

    await tx.insert(auditLogs).values({
      category: "POS",
      action: "SALES_RETURN",
      performedBy: input.performedBy.name,
      performedById: input.performedBy.id,
      performedByRole: input.performedBy.role,
      source: "POS",
      details: JSON.stringify({ returnNumber, orderNumber: order.orderNumber, totalRefund, refundMethod: input.refundMethod }),
    });

    return savedReturn;
  });
}

export async function getOrderReturns(orderId: string) {
  await ensureDatabaseAndTablesExist();
  const list = await txSelectOrderReturns(orderId);
  return list;
}

async function txSelectOrderReturns(orderId: string) {
  const returnsList = await db.select().from(salesReturns).where(eq(salesReturns.originalOrderId, orderId)).orderBy(desc(salesReturns.createdAt));
  if (!returnsList.length) return [];
  const allItems = await Promise.all(returnsList.map((r) => db.select().from(salesReturnItems).where(eq(salesReturnItems.returnId, r.id))));
  return returnsList.map((r, idx) => ({ ...r, items: allItems[idx] }));
}
