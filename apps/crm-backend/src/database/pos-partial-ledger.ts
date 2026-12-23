import { eq } from "drizzle-orm";
import { auditLogs, customerActivities, customerLedger, customers } from "./schema";
import type { db } from "./index";

type DbTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export interface InvoiceLedgerSyncParams {
  customerId: string;
  orderId: string;
  orderNumber: string;
  transactionType: "DEBIT" | "CREDIT";
  amount: number;
  paymentMethod: string;
  actionType: string;
  notes: string;
  source: string;
  performedBy: { id?: string; name: string; role?: string; email?: string };
}

export async function syncInvoiceBalanceAndActivityTx(tx: DbTx, params: InvoiceLedgerSyncParams) {
  if (params.amount <= 0) return;
  const [cust] = await tx.select().from(customers).where(eq(customers.id, params.customerId)).limit(1);
  if (!cust) return;

  const prevBal = Number(cust.currentBalance) || 0;
  const creditLimit = Number(cust.creditLimit) || 0;
  const nextBal =
    params.transactionType === "DEBIT"
      ? prevBal + params.amount
      : Math.max(0, prevBal - params.amount);

  if (params.transactionType === "DEBIT" && creditLimit > 0 && nextBal > creditLimit) {
    throw new Error(
      `Credit limit exceeded for ${cust.name}: Limit ${creditLimit.toFixed(2)}, Projected Balance ${nextBal.toFixed(2)}.`
    );
  }

  await tx
    .update(customers)
    .set({
      currentBalance: nextBal.toFixed(2),
      allowCredit: params.transactionType === "DEBIT" ? true : cust.allowCredit,
      updatedById: params.performedBy.id || null,
      updatedByName: params.performedBy.name,
      updatedByRole: params.performedBy.role || "ADMIN",
      updatedAt: new Date(),
    })
    .where(eq(customers.id, cust.id));

  await tx.insert(customerLedger).values({
    customerId: cust.id,
    orderId: params.orderId,
    transactionType: params.transactionType,
    amount: params.amount.toFixed(2),
    runningBalance: nextBal.toFixed(2),
    paymentMethod: params.paymentMethod,
    notes: params.notes,
  });

  await tx.insert(customerActivities).values({
    customerId: cust.id,
    actionType: params.actionType,
    fieldName: "currentBalance",
    oldValue: prevBal.toFixed(2),
    newValue: nextBal.toFixed(2),
    notes: params.notes,
    performedById: params.performedBy.id || null,
    performedByName: params.performedBy.name,
    performedByRole: params.performedBy.role || "ADMIN",
    performedByEmail: params.performedBy.email || null,
    source: params.source,
  });

  await tx.insert(auditLogs).values({
    action: params.actionType,
    category: "POS_CREDIT",
    performedBy: params.performedBy.name,
    performedById: params.performedBy.id || null,
    performedByName: params.performedBy.name,
    performedByRole: params.performedBy.role || "ADMIN",
    source: params.source,
    details: `${cust.name} • ${params.notes} (Balance: ${prevBal.toFixed(2)} -> ${nextBal.toFixed(2)})`,
  });
}
