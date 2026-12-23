import { Injectable } from "@nestjs/common";
import PDFDocument = require("pdfkit");
import { desc, eq } from "drizzle-orm";
import { db, customerLedger, customers, orderItems, orderPayments, orders, storeSettings } from "@/database";

@Injectable()
export class InvoicePdfService {
  async generateInvoicePdf(orderId: string): Promise<{ buffer: Buffer; fileName: string }> {
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order) throw new Error("Invoice not found for PDF generation.");

    const [items, payments, storeRows, custRows] = await Promise.all([
      db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
      db.select().from(orderPayments).where(eq(orderPayments.orderId, order.id)),
      db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1),
      order.customerId ? db.select().from(customers).where(eq(customers.id, order.customerId)).limit(1) : Promise.resolve([]),
    ]);

    const store = storeRows[0];
    const customer = custRows[0];
    const sym = store?.currencySymbol || "Rs";

    const buffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ size: "A4", margin: 40 });
      const chunks: Buffer[] = [];
      doc.on("data", (c: Buffer) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.fontSize(18).font("Helvetica-Bold").text(store?.storeName || "Store Invoice", { align: "left" });
      if (store?.phone) doc.fontSize(9).font("Helvetica").text(`Tel: ${store.phone}`);
      if (store?.taxRegistrationNumber) doc.fontSize(9).text(`Tax ID: ${store.taxRegistrationNumber}`);

      doc.moveDown(0.8);
      doc.fontSize(12).font("Helvetica-Bold").text(`INVOICE #${order.orderNumber}`);
      doc.fontSize(9).font("Helvetica").text(`Date: ${order.createdAt.toLocaleString()}   |   Status: ${order.paymentStatus}`);
      if (customer) {
        doc.text(`Customer: ${customer.name}${customer.phone ? ` (${customer.phone})` : ""}`);
      }

      doc.moveDown(1);
      doc.font("Helvetica-Bold").fontSize(9);
      doc.text("Item", 40, doc.y, { continued: true, width: 240 });
      doc.text("Qty", 290, doc.y, { continued: true, width: 70, align: "right" });
      doc.text("Rate", 370, doc.y, { continued: true, width: 70, align: "right" });
      doc.text("Total", 450, doc.y, { width: 100, align: "right" });
      doc.moveTo(40, doc.y + 4).lineTo(555, doc.y + 4).stroke();
      doc.moveDown(0.6);

      doc.font("Helvetica").fontSize(9);
      for (const item of items) {
        const y = doc.y;
        doc.text(item.productName, 40, y, { width: 240 });
        doc.text(`${Number(item.quantity)} ${item.unitSymbol}`, 290, y, { width: 70, align: "right" });
        doc.text(`${sym} ${Number(item.unitPrice).toFixed(2)}`, 370, y, { width: 70, align: "right" });
        doc.text(`${sym} ${Number(item.lineTotal).toFixed(2)}`, 450, y, { width: 100, align: "right" });
        doc.moveDown(0.5);
      }

      doc.moveDown(0.6);
      doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(0.5);

      doc.fontSize(9).text(`Subtotal: ${sym} ${Number(order.subtotal).toFixed(2)}`, { align: "right" });
      if (Number(order.discount) > 0) doc.text(`Discount: -${sym} ${Number(order.discount).toFixed(2)}`, { align: "right" });
      if (Number(order.tax) > 0) doc.text(`Tax: ${sym} ${Number(order.tax).toFixed(2)}`, { align: "right" });
      doc.fontSize(12).font("Helvetica-Bold").text(`TOTAL: ${sym} ${Number(order.total).toFixed(2)}`, { align: "right" });

      const paidAmt = Number(order.paidAmount) > 0 ? Number(order.paidAmount) : order.paymentStatus === "PAID" ? Number(order.total) : 0;
      const balanceDue = Number(order.balanceDue) > 0 ? Number(order.balanceDue) : Math.max(0, Number(order.total) - paidAmt);
      doc.fontSize(9).font("Helvetica").text(`Paid: ${sym} ${paidAmt.toFixed(2)}`, { align: "right" });
      if (balanceDue > 0.01) {
        doc.fontSize(10).font("Helvetica-Bold").text(`BALANCE DUE: ${sym} ${balanceDue.toFixed(2)}`, { align: "right" });
      }

      if (payments.length > 0) {
        doc.moveDown(0.6);
        doc.fontSize(9).font("Helvetica-Bold").text("Payments:");
        doc.font("Helvetica");
        for (const p of payments) {
          doc.text(`• ${p.paymentMethodCode}: ${sym} ${Number(p.amount).toFixed(2)}${p.reference ? ` (Ref: ${p.reference})` : ""}`);
        }
      }

      if (store?.receiptFooter) {
        doc.moveDown(1.5);
        doc.fontSize(9).font("Helvetica-Oblique").text(store.receiptFooter, { align: "center" });
      }
      doc.end();
    });

    return { buffer, fileName: `Invoice-${order.orderNumber}.pdf` };
  }

  async generateCustomerStatementPdf(customerId: string): Promise<{ buffer: Buffer; fileName: string }> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, customerId)).limit(1);
    if (!customer) throw new Error("Customer not found for statement PDF.");

    const [ledger, storeRows] = await Promise.all([
      db.select().from(customerLedger).where(eq(customerLedger.customerId, customerId)).orderBy(desc(customerLedger.createdAt)),
      db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1),
    ]);

    const store = storeRows[0];
    const sym = store?.currencySymbol || "Rs";

    const buffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ size: "A4", margin: 40 });
      const chunks: Buffer[] = [];
      doc.on("data", (c: Buffer) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.fontSize(16).font("Helvetica-Bold").text(store?.storeName || "Store Account Statement");
      if (store?.phone) doc.fontSize(9).font("Helvetica").text(`Tel: ${store.phone}`);
      doc.moveDown(0.6);
      doc.fontSize(12).font("Helvetica-Bold").text(`CUSTOMER STATEMENT: ${customer.name}`);
      doc.fontSize(9).font("Helvetica").text(
        `Generated: ${new Date().toLocaleString()}   |   Current Balance: ${sym} ${Number(customer.currentBalance || 0).toFixed(2)}`
      );
      if (customer.phone) doc.text(`Phone: ${customer.phone}${customer.taxNumber ? `   |   Tax ID: ${customer.taxNumber}` : ""}`);
      doc.moveDown(0.8);

      doc.font("Helvetica-Bold").fontSize(9);
      doc.text("Date", 40, doc.y, { continued: true, width: 120 });
      doc.text("Type", 165, doc.y, { continued: true, width: 70 });
      doc.text("Details", 240, doc.y, { continued: true, width: 165 });
      doc.text("Amount", 410, doc.y, { continued: true, width: 70, align: "right" });
      doc.text("Balance", 485, doc.y, { width: 70, align: "right" });
      doc.moveTo(40, doc.y + 4).lineTo(555, doc.y + 4).stroke();
      doc.moveDown(0.6);

      doc.font("Helvetica").fontSize(8.5);
      for (const row of ledger.slice(0, 60)) {
        const y = doc.y;
        doc.text(row.createdAt.toLocaleDateString(), 40, y, { width: 120 });
        doc.text(row.transactionType, 165, y, { width: 70 });
        doc.text(row.notes || row.paymentMethod || "—", 240, y, { width: 165 });
        doc.text(`${row.transactionType === "DEBIT" ? "+" : "-"}${sym} ${Number(row.amount).toFixed(2)}`, 410, y, { width: 70, align: "right" });
        doc.text(`${sym} ${Number(row.runningBalance).toFixed(2)}`, 485, y, { width: 70, align: "right" });
        doc.moveDown(0.45);
      }

      doc.end();
    });

    return { buffer, fileName: `Statement-${customer.name.replace(/[^a-z0-9]/gi, "_")}.pdf` };
  }
}
