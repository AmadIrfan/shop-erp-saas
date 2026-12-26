import PDFDocument = require("pdfkit");
import { and, desc, eq, inArray } from "drizzle-orm";
import {
  customerLedger,
  customers,
  db,
  orderItems,
  orderPayments,
  orders,
  storeSettings,
} from "@/database";

export interface StatementFilterOptions {
  startDate?: string;
  endDate?: string;
  orderIds?: string[];
  paymentStatus?: "ALL" | "PAID" | "UNPAID";
  includeItems?: boolean;
  includePayments?: boolean;
  includeLedger?: boolean;
}

function inDateRange(date: Date, startDate?: string, endDate?: string): boolean {
  const ymd = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  if (startDate && ymd < startDate) return false;
  if (endDate && ymd > endDate) return false;
  return true;
}

function ensureSpace(doc: PDFKit.PDFDocument, needed = 60) {
  if (doc.y + needed > 750) {
    doc.addPage();
  }
}

export async function buildFilteredCustomerStatementPdf(
  customerId: string,
  opts: StatementFilterOptions = {}
): Promise<{ buffer: Buffer; fileName: string }> {
  const [customer] = await db.select().from(customers).where(eq(customers.id, customerId)).limit(1);
  if (!customer) throw new Error("Customer not found for statement PDF.");

  const [allOrders, allLedger, storeRows] = await Promise.all([
    db.select().from(orders).where(and(eq(orders.customerId, customerId), eq(orders.isActive, true))).orderBy(desc(orders.createdAt)),
    db.select().from(customerLedger).where(eq(customerLedger.customerId, customerId)).orderBy(desc(customerLedger.createdAt)),
    db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1),
  ]);

  const orderIdSet = opts.orderIds?.length ? new Set(opts.orderIds) : null;
  const filteredOrders = allOrders.filter((o) => {
    if (o.status === "HOLD" || o.status === "VOID") return false;
    if (orderIdSet && !orderIdSet.has(o.id)) return false;
    if (!inDateRange(o.createdAt, opts.startDate, opts.endDate)) return false;
    const isPaid = o.paymentStatus === "PAID";
    if (opts.paymentStatus === "PAID" && !isPaid) return false;
    if (opts.paymentStatus === "UNPAID" && isPaid) return false;
    return true;
  });

  const filteredLedger = allLedger.filter((l) => {
    if (orderIdSet && l.orderId && !orderIdSet.has(l.orderId)) return false;
    return inDateRange(l.createdAt, opts.startDate, opts.endDate);
  });

  const ids = filteredOrders.map((o) => o.id);
  const [items, payments] = ids.length
    ? await Promise.all([
        opts.includeItems !== false ? db.select().from(orderItems).where(inArray(orderItems.orderId, ids)) : Promise.resolve([]),
        opts.includePayments !== false ? db.select().from(orderPayments).where(inArray(orderPayments.orderId, ids)) : Promise.resolve([]),
      ])
    : [[], []];

  const store = storeRows[0];
  const sym = store?.currencySymbol || "Rs";
  const totalBilled = filteredOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const totalPaid = filteredOrders.reduce((s, o) => s + (Number(o.paidAmount) || 0), 0);

  const buffer = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(15).font("Helvetica-Bold").text(store?.storeName || "Store Account Statement");
    if (store?.phone) doc.fontSize(8.5).font("Helvetica").text(`Tel: ${store.phone}`);
    doc.moveDown(0.5);

    doc.fontSize(11).font("Helvetica-Bold").text(`CUSTOMER STATEMENT: ${customer.name}`);
    const periodLabel = opts.startDate || opts.endDate ? `${opts.startDate || "Start"} to ${opts.endDate || "Today"}` : "All Time";
    doc.fontSize(8.5).font("Helvetica").text(
      `Period: ${periodLabel}   |   Invoices: ${filteredOrders.length}   |   Billed: ${sym} ${totalBilled.toFixed(2)}   |   Paid: ${sym} ${totalPaid.toFixed(2)}   |   Account Due: ${sym} ${Number(customer.currentBalance || 0).toFixed(2)}`
    );
    if (customer.phone) doc.text(`Phone: ${customer.phone}${customer.taxNumber ? `   |   Tax ID: ${customer.taxNumber}` : ""}`);
    doc.moveDown(0.7);

    if (filteredOrders.length > 0) {
      doc.font("Helvetica-Bold").fontSize(10).text(`INVOICES (${filteredOrders.length})`);
      doc.moveTo(40, doc.y + 2).lineTo(555, doc.y + 2).stroke();
      doc.moveDown(0.4);

      for (const ord of filteredOrders) {
        ensureSpace(doc, 45);
        doc.font("Helvetica-Bold").fontSize(9).text(
          `#${ord.orderNumber}   •   ${ord.createdAt.toLocaleDateString()}   •   ${ord.status} (${ord.paymentStatus})   •   Total: ${sym} ${Number(ord.total).toFixed(2)}   |   Paid: ${sym} ${Number(ord.paidAmount).toFixed(2)}   |   Due: ${sym} ${Number(ord.balanceDue).toFixed(2)}`
        );

        if (opts.includeItems !== false) {
          const ordItems = items.filter((i) => i.orderId === ord.id);
          doc.font("Helvetica").fontSize(8);
          for (const it of ordItems) {
            ensureSpace(doc, 16);
            const preTax = Number(it.quantity) * Number(it.unitPrice || 0);
            doc.text(`   • ${it.productName} (${Number(it.quantity)} ${it.unitSymbol} × ${sym} ${Number(it.unitPrice).toFixed(2)}) = ${sym} ${(preTax > 0 ? preTax : Number(it.lineTotal)).toFixed(2)}`);
          }
        }

        if (opts.includePayments !== false) {
          const ordPay = payments.filter((p) => p.orderId === ord.id);
          if (ordPay.length > 0) {
            doc.font("Helvetica-Oblique").fontSize(8);
            for (const p of ordPay) {
              ensureSpace(doc, 16);
              doc.text(`   ↳ Payment #${p.installmentNumber || 1} (${p.paymentMethodCode}): ${sym} ${Number(p.amount).toFixed(2)} on ${p.createdAt.toLocaleDateString()}${p.balanceAfter != null ? ` (Remaining: ${sym} ${Number(p.balanceAfter).toFixed(2)})` : ""}`);
            }
          }
        }
        doc.moveDown(0.35);
      }
    }

    if (opts.includeLedger !== false && filteredLedger.length > 0) {
      ensureSpace(doc, 55);
      doc.moveDown(0.4);
      doc.font("Helvetica-Bold").fontSize(10).text(`ACCOUNT LEDGER (${filteredLedger.length})`);
      doc.moveTo(40, doc.y + 2).lineTo(555, doc.y + 2).stroke();
      doc.moveDown(0.4);

      doc.font("Helvetica").fontSize(8);
      for (const row of filteredLedger) {
        ensureSpace(doc, 18);
        const sign = row.transactionType === "DEBIT" ? "+" : "-";
        doc.text(
          `${row.createdAt.toLocaleDateString()}   [${row.transactionType}]   ${sign}${sym} ${Number(row.amount).toFixed(2)}   (Bal: ${sym} ${Number(row.runningBalance).toFixed(2)})   —   ${row.notes || row.paymentMethod || ""}`
        );
      }
    }

    doc.end();
  });

  return { buffer, fileName: `Statement-${customer.name.replace(/[^a-z0-9]/gi, "_")}.pdf` };
}
