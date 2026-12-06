import { eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { customerLedger, customers, orderItems, orderPayments, orders } from "./schema";

export async function toggleOrderItemCollected(
  itemId: string,
  isCollected: boolean,
  performedBy: { id?: string; name: string }
) {
  await ensureDatabaseAndTablesExist();
  const [item] = await db
    .update(orderItems)
    .set({ isCollected, updatedAt: new Date() })
    .where(eq(orderItems.id, itemId))
    .returning();
  if (!item) throw new Error("Order item not found");

  const [order] = await db.select().from(orders).where(eq(orders.id, item.orderId));
  if (order && order.fulfillmentStatus === "TO_COLLECT" && isCollected) {
    await db
      .update(orders)
      .set({ fulfillmentStatus: "COLLECTING", collectedByName: performedBy.name, updatedAt: new Date() })
      .where(eq(orders.id, order.id));
  }
  return item;
}

export async function updateOrderFulfillmentStatus(
  orderId: string,
  fulfillmentStatus: "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED",
  performedBy: { id?: string; name: string }
) {
  await ensureDatabaseAndTablesExist();
  const now = new Date();
  const [updated] = await db
    .update(orders)
    .set({
      fulfillmentStatus,
      collectedByName: performedBy.name,
      ...(fulfillmentStatus === "READY_TO_DELIVER" ? { collectedAt: now } : {}),
      ...(fulfillmentStatus === "DELIVERED" ? { deliveredAt: now } : {}),
      updatedAt: now,
    })
    .where(eq(orders.id, orderId))
    .returning();
  return updated;
}

export async function collectOrderPayment(
  orderId: string,
  payments: Array<{ paymentMethodCode: string; amount: number; reference?: string }>,
  performedBy: { id?: string; name: string }
) {
  await ensureDatabaseAndTablesExist();
  return await db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, orderId));
    if (!order) throw new Error("Order not found");
    const total = Number(order.total) || 0;
    const tendered = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    if (tendered + 0.01 < total) {
      throw new Error(`Insufficient payment: total is ${total.toFixed(2)}, received ${tendered.toFixed(2)}`);
    }
    const primaryMethod = payments.length > 1 ? "SPLIT" : payments[0]?.paymentMethodCode || "CASH";
    await tx.delete(orderPayments).where(eq(orderPayments.orderId, orderId));
    await tx.insert(orderPayments).values(
      payments.map((p) => ({
        orderId,
        paymentMethodCode: p.paymentMethodCode,
        amount: Number(p.amount).toFixed(2),
        reference: p.reference || null,
      }))
    );
    const [updated] = await tx
      .update(orders)
      .set({
        status: "COMPLETED",
        paymentStatus: "PAID",
        paymentMethod: primaryMethod,
        amountTendered: tendered.toFixed(2),
        changeGiven: Math.max(0, tendered - total).toFixed(2),
        cashierName: order.cashierName || performedBy.name,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId))
      .returning();
    if (order.customerId && order.paymentStatus !== "PAID") {
      const [cust] = await tx.select().from(customers).where(eq(customers.id, order.customerId)).limit(1);
      if (cust) {
        const nextBal = Math.max(0, (Number(cust.currentBalance) || 0) - total);
        await tx.update(customers).set({ currentBalance: nextBal.toFixed(2), updatedAt: new Date() }).where(eq(customers.id, cust.id));
        await tx.insert(customerLedger).values({ customerId: cust.id, orderId, transactionType: "CREDIT", amount: total.toFixed(2), runningBalance: nextBal.toFixed(2), paymentMethod: primaryMethod, notes: `Collected Invoice ${order.orderNumber}` });
      }
    }
    return updated;
  });
}
