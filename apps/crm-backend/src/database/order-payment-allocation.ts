import { asc, eq } from "drizzle-orm";
import { orderPayments, orders } from "./schema";
import type { db } from "./index";

type DbTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function allocateCustomerPaymentToOrdersTx(
  tx: DbTx,
  params: {
    customerId: string;
    orderId?: string;
    amount: number;
    paymentMethod: string;
    reference?: string;
    actorName: string;
  }
): Promise<string[]> {
  const targetOrders = params.orderId
    ? await tx.select().from(orders).where(eq(orders.id, params.orderId)).limit(1)
    : (
        await tx
          .select()
          .from(orders)
          .where(eq(orders.customerId, params.customerId))
          .orderBy(asc(orders.createdAt))
      ).filter((o) => o.status !== "VOID" && o.status !== "HOLD" && o.paymentStatus !== "PAID");

  let remaining = params.amount;
  const allocatedOrderNumbers: string[] = [];

  for (const ord of targetOrders) {
    if (remaining <= 0.005) break;
    if (ord.paymentStatus === "PAID" || ord.status === "VOID") continue;
    const total = Number(ord.total) || 0;
    const prevPaid = Number(ord.paidAmount) || 0;
    const orderDue = Math.max(0, total - prevPaid);
    if (orderDue <= 0) continue;

    const applied = Math.min(orderDue, remaining);
    remaining = Math.max(0, remaining - applied);
    const nextPaid = Math.min(total, prevPaid + applied);
    const nextBalance = Math.max(0, total - nextPaid);
    const fullyPaid = nextBalance <= 0.01;

    const existing = await tx
      .select({ id: orderPayments.id })
      .from(orderPayments)
      .where(eq(orderPayments.orderId, ord.id));
    const nextSeq = existing.length + 1;

    await tx.insert(orderPayments).values({
      orderId: ord.id,
      customerId: params.customerId,
      installmentNumber: nextSeq,
      paymentMethodCode: params.paymentMethod || "CASH",
      amount: applied.toFixed(2),
      balanceAfter: nextBalance.toFixed(2),
      reference: params.reference?.trim() || null,
      collectedByName: params.actorName,
      notes: fullyPaid ? "Final settlement" : `Installment #${nextSeq}`,
    });

    await tx
      .update(orders)
      .set({
        status: fullyPaid ? "COMPLETED" : "PENDING_PAYMENT",
        paymentStatus: fullyPaid ? "PAID" : "PARTIALLY_PAID",
        paidAmount: nextPaid.toFixed(2),
        balanceDue: nextBalance.toFixed(2),
        paymentMethod: params.paymentMethod || "CASH",
        amountTendered: ((Number(ord.amountTendered) || 0) + applied).toFixed(2),
        updatedAt: new Date(),
      })
      .where(eq(orders.id, ord.id));

    allocatedOrderNumbers.push(ord.orderNumber);
  }

  return allocatedOrderNumbers;
}
