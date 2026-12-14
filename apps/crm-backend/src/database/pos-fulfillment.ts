import { eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { orderItems, orderPayments, orders } from "./schema";
import { syncInvoiceBalanceAndActivityTx } from "./pos-partial-ledger";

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
  performedBy: { id?: string; name: string; role?: string }
) {
  await ensureDatabaseAndTablesExist();
  return await db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, orderId));
    if (!order) throw new Error("Order not found");
    const total = Number(order.total) || 0;
    const prevPaid = Number(order.paidAmount) || 0;
    const remainingDue = Math.max(0, total - prevPaid);
    const tendered = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    if (tendered <= 0) throw new Error("Payment amount must be greater than zero.");

    const applied = remainingDue > 0 ? Math.min(remainingDue, tendered) : tendered;
    const nextPaid = Math.min(total, prevPaid + applied);
    const nextBalance = Math.max(0, total - nextPaid);
    const isFullyPaid = nextBalance <= 0.01;
    const primaryMethod = payments.length > 1 ? "SPLIT" : payments[0]?.paymentMethodCode || "CASH";

    await tx.insert(orderPayments).values(
      payments.map((p) => ({
        orderId, paymentMethodCode: p.paymentMethodCode,
        amount: Math.min(Number(p.amount), applied).toFixed(2),
        reference: p.reference || null, collectedByName: performedBy.name,
        notes: isFullyPaid ? "Final settlement" : "Partial installment",
      }))
    );

    const [updated] = await tx
      .update(orders)
      .set({
        status: isFullyPaid ? "COMPLETED" : "PENDING_PAYMENT",
        paymentStatus: isFullyPaid ? "PAID" : "PARTIALLY_PAID",
        paidAmount: nextPaid.toFixed(2),
        balanceDue: nextBalance.toFixed(2),
        paymentMethod: primaryMethod,
        amountTendered: ((Number(order.amountTendered) || 0) + tendered).toFixed(2),
        changeGiven: Math.max(0, tendered - remainingDue).toFixed(2),
        cashierName: order.cashierName || performedBy.name,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId))
      .returning();

    if (order.customerId && applied > 0) {
      await syncInvoiceBalanceAndActivityTx(tx, {
        customerId: order.customerId, orderId, orderNumber: order.orderNumber,
        transactionType: "CREDIT", amount: applied, paymentMethod: primaryMethod,
        actionType: "INSTALLMENT_COLLECTED",
        notes: `Collected ${applied.toFixed(2)} on Invoice #${order.orderNumber} (Remaining: ${nextBalance.toFixed(2)})`,
        source: "MANUAL", performedBy,
      });
    }
    return updated;
  });
}
