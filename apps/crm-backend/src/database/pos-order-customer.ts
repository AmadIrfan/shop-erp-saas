import { eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { syncInvoiceBalanceAndActivityTx } from "./pos-partial-ledger";
import { customerActivities, customers, orders } from "./schema";

export async function assignOrderCustomer(
  orderId: string,
  customerId: string,
  performedBy: { id?: string; name: string; email?: string }
) {
  await ensureDatabaseAndTablesExist();
  return await db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order) throw new Error("Order not found");
    if (order.status === "VOID") throw new Error("Cannot reassign a voided invoice");

    const [target] = await tx.select().from(customers).where(eq(customers.id, customerId)).limit(1);
    if (!target || !target.isActive) throw new Error("Target customer not found");

    if (order.customerId === customerId) return order;
    const oldCustomerId = order.customerId;

    const [updated] = await tx
      .update(orders)
      .set({ customerId, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning();

    const balanceDue = Number(order.balanceDue) || 0;
    if (balanceDue > 0.01) {
      if (oldCustomerId) {
        await syncInvoiceBalanceAndActivityTx(tx, {
          customerId: oldCustomerId,
          orderId,
          orderNumber: order.orderNumber,
          transactionType: "CREDIT",
          amount: balanceDue,
          paymentMethod: "REASSIGN",
          actionType: "INVOICE_REASSIGNED_OUT",
          notes: `Reassigned Invoice #${order.orderNumber} to ${target.name}`,
          source: "MANUAL",
          performedBy,
        });
      }
      await syncInvoiceBalanceAndActivityTx(tx, {
        customerId,
        orderId,
        orderNumber: order.orderNumber,
        transactionType: "DEBIT",
        amount: balanceDue,
        paymentMethod: "REASSIGN",
        actionType: "INVOICE_REASSIGNED_IN",
        notes: `Assigned Invoice #${order.orderNumber} (${balanceDue.toFixed(2)} due)`,
        source: "MANUAL",
        performedBy,
      });
    } else {
      await tx.insert(customerActivities).values({
        customerId,
        actionType: "INVOICE_ASSIGNED",
        notes: `Assigned Invoice #${order.orderNumber}`,
        performedById: performedBy.id,
        performedByName: performedBy.name,
        performedByEmail: performedBy.email,
        source: "MANUAL",
      });
    }

    return updated;
  });
}
