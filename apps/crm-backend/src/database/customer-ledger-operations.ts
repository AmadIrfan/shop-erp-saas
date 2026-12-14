import { desc, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { customerLedger, customers, orderPayments, orders } from "./schema";
import { logCustomerActivity } from "./activity-queries";

export interface LedgerActor {
  id?: string;
  name?: string;
  role?: string;
  email?: string;
}

export async function getCustomerLedgerEntries(customerId: string) {
  await ensureDatabaseAndTablesExist();
  return await db
    .select()
    .from(customerLedger)
    .where(eq(customerLedger.customerId, customerId))
    .orderBy(desc(customerLedger.createdAt));
}

export async function addCustomerPendingBill(input: {
  customerId: string;
  amount: number;
  referenceNumber?: string;
  notes?: string;
  performedBy?: LedgerActor;
}) {
  await ensureDatabaseAndTablesExist();
  const amt = Number(input.amount);
  if (!Number.isFinite(amt) || amt <= 0) throw new Error("Pending bill amount must be greater than zero.");

  const actorName = input.performedBy?.name || "Admin";
  const actorRole = input.performedBy?.role || "ADMIN";

  return await db.transaction(async (tx) => {
    const [cust] = await tx.select().from(customers).where(eq(customers.id, input.customerId)).limit(1);
    if (!cust) throw new Error("Customer not found.");

    const prevBal = Number(cust.currentBalance) || 0;
    const nextBal = prevBal + amt;

    await tx
      .update(customers)
      .set({
        currentBalance: nextBal.toFixed(2),
        allowCredit: true,
        updatedById: input.performedBy?.id || null,
        updatedByName: actorName,
        updatedByRole: actorRole,
        updatedAt: new Date(),
      })
      .where(eq(customers.id, cust.id));

    const noteParts = [
      input.referenceNumber?.trim() ? `Ref #${input.referenceNumber.trim()}` : "Previous Pending Bill",
      input.notes?.trim() || "",
    ].filter(Boolean);

    const [entry] = await tx
      .insert(customerLedger)
      .values({
        customerId: cust.id,
        transactionType: "DEBIT",
        amount: amt.toFixed(2),
        runningBalance: nextBal.toFixed(2),
        paymentMethod: "PREVIOUS_BILL",
        notes: noteParts.join(" • "),
      })
      .returning();

    await logCustomerActivity({
      customerId: cust.id,
      actionType: "PENDING_BILL_ADDED",
      fieldName: "currentBalance",
      oldValue: prevBal.toFixed(2),
      newValue: nextBal.toFixed(2),
      notes: noteParts.join(" • "),
      performedById: input.performedBy?.id,
      performedByName: actorName,
      performedByRole: actorRole,
      performedByEmail: input.performedBy?.email,
      source: "MANUAL",
    });

    return { entry, currentBalance: nextBal.toFixed(2) };
  });
}

export async function recordCustomerPayment(input: {
  customerId: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  orderId?: string;
  notes?: string;
  performedBy?: LedgerActor;
}) {
  await ensureDatabaseAndTablesExist();
  const amt = Number(input.amount);
  if (!Number.isFinite(amt) || amt <= 0) throw new Error("Payment amount must be greater than zero.");

  const actorName = input.performedBy?.name || "Admin";
  const actorRole = input.performedBy?.role || "ADMIN";

  return await db.transaction(async (tx) => {
    const [cust] = await tx.select().from(customers).where(eq(customers.id, input.customerId)).limit(1);
    if (!cust) throw new Error("Customer not found.");

    const prevBal = Number(cust.currentBalance) || 0;
    const nextBal = Math.max(0, prevBal - amt);

    await tx
      .update(customers)
      .set({
        currentBalance: nextBal.toFixed(2),
        updatedById: input.performedBy?.id || null,
        updatedByName: actorName,
        updatedByRole: actorRole,
        updatedAt: new Date(),
      })
      .where(eq(customers.id, cust.id));

    if (input.orderId) {
      const [ord] = await tx.select().from(orders).where(eq(orders.id, input.orderId)).limit(1);
      if (ord && ord.paymentStatus !== "PAID") {
        const total = Number(ord.total) || 0;
        const prevPaid = Number(ord.paidAmount) || 0;
        const applied = Math.min(Math.max(0, total - prevPaid), amt);
        const nextPaid = Math.min(total, prevPaid + applied);
        const nextBalance = Math.max(0, total - nextPaid);
        const fullyPaid = nextBalance <= 0.01;
        await tx.insert(orderPayments).values({
          orderId: ord.id,
          paymentMethodCode: input.paymentMethod || "CASH",
          amount: applied.toFixed(2),
          reference: input.reference?.trim() || null,
          collectedByName: actorName,
          notes: fullyPaid ? "Final settlement" : "Partial installment",
        });
        await tx
          .update(orders)
          .set({
            status: fullyPaid ? "COMPLETED" : "PENDING_PAYMENT",
            paymentStatus: fullyPaid ? "PAID" : "PARTIALLY_PAID",
            paidAmount: nextPaid.toFixed(2),
            balanceDue: nextBalance.toFixed(2),
            paymentMethod: input.paymentMethod || "CASH",
            amountTendered: ((Number(ord.amountTendered) || 0) + amt).toFixed(2),
            updatedAt: new Date(),
          })
          .where(eq(orders.id, ord.id));
      }
    }

    const noteParts = [
      input.reference?.trim() ? `Ref: ${input.reference.trim()}` : "Account Payment Received",
      input.notes?.trim() || "",
    ].filter(Boolean);

    const [entry] = await tx
      .insert(customerLedger)
      .values({
        customerId: cust.id,
        orderId: input.orderId || null,
        transactionType: "CREDIT",
        amount: amt.toFixed(2),
        runningBalance: nextBal.toFixed(2),
        paymentMethod: input.paymentMethod || "CASH",
        notes: noteParts.join(" • "),
      })
      .returning();

    await logCustomerActivity({
      customerId: cust.id,
      actionType: "PAYMENT_RECEIVED",
      fieldName: "currentBalance",
      oldValue: prevBal.toFixed(2),
      newValue: nextBal.toFixed(2),
      notes: `${input.paymentMethod || "CASH"}: ${amt.toFixed(2)} • ${noteParts.join(" • ")}`,
      performedById: input.performedBy?.id,
      performedByName: actorName,
      performedByRole: actorRole,
      performedByEmail: input.performedBy?.email,
      source: "MANUAL",
    });

    return { entry, currentBalance: nextBal.toFixed(2) };
  });
}
