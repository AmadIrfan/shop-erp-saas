import { Injectable } from "@nestjs/common";
import PDFDocument = require("pdfkit");
import { eq } from "drizzle-orm";
import { db, customers, orderItems, orderPayments, orders, storeSettings } from "@/database";

import { buildFilteredCustomerStatementPdf, type StatementFilterOptions } from "./statement-pdf.helper";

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
      const hdrY = doc.y;
      doc.text("Item", 40, hdrY, { width: 235 });
      doc.text("Qty", 285, hdrY, { width: 70, align: "right" });
      doc.text("Rate", 365, hdrY, { width: 80, align: "right" });
      doc.text("Total", 455, hdrY, { width: 100, align: "right" });
      const lineY = hdrY + 14;
      doc.moveTo(40, lineY).lineTo(555, lineY).stroke();
      doc.y = lineY + 8;

      doc.font("Helvetica").fontSize(9);
      for (const item of items) {
        const y = doc.y;
        const nameHeight = doc.heightOfString(item.productName, { width: 235 });
        const baseAmt = Number(item.quantity) * Number(item.unitPrice || 0);
        const lineAmt = baseAmt > 0 ? baseAmt : Number(item.lineTotal);
        doc.text(item.productName, 40, y, { width: 235 });
        doc.text(`${Number(item.quantity)} ${item.unitSymbol}`, 285, y, { width: 70, align: "right" });
        doc.text(`${sym} ${Number(item.unitPrice).toFixed(2)}`, 365, y, { width: 80, align: "right" });
        doc.text(`${sym} ${lineAmt.toFixed(2)}`, 455, y, { width: 100, align: "right" });
        doc.y = y + Math.max(16, nameHeight + 5);
      }

      doc.moveDown(0.4);
      doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(0.5);

      doc.fontSize(9).text(`Subtotal: ${sym} ${Number(order.subtotal).toFixed(2)}`, 40, doc.y, { width: 515, align: "right" });
      if (Number(order.discount) > 0) doc.text(`Discount: -${sym} ${Number(order.discount).toFixed(2)}`, 40, doc.y, { width: 515, align: "right" });
      if (Number(order.tax) > 0) doc.text(`Tax: ${sym} ${Number(order.tax).toFixed(2)}`, 40, doc.y, { width: 515, align: "right" });
      doc.fontSize(12).font("Helvetica-Bold").text(`TOTAL: ${sym} ${Number(order.total).toFixed(2)}`, 40, doc.y, { width: 515, align: "right" });

      const paidAmt = Number(order.paidAmount) > 0 ? Number(order.paidAmount) : order.paymentStatus === "PAID" ? Number(order.total) : 0;
      const balanceDue = Number(order.balanceDue) > 0 ? Number(order.balanceDue) : Math.max(0, Number(order.total) - paidAmt);
      doc.fontSize(9).font("Helvetica").text(`Paid: ${sym} ${paidAmt.toFixed(2)}`, 40, doc.y, { width: 515, align: "right" });
      if (balanceDue > 0.01) {
        doc.fontSize(10).font("Helvetica-Bold").text(`BALANCE DUE: ${sym} ${balanceDue.toFixed(2)}`, 40, doc.y, { width: 515, align: "right" });
      }

      if (payments.length > 0) {
        doc.moveDown(0.6);
        doc.fontSize(9).font("Helvetica-Bold").text("Payments:", 40, doc.y, { width: 515, align: "left" });
        doc.font("Helvetica");
        for (const p of payments) {
          doc.text(`• ${p.paymentMethodCode}: ${sym} ${Number(p.amount).toFixed(2)}${p.reference ? ` (Ref: ${p.reference})` : ""}`, 40, doc.y, { width: 515, align: "left" });
        }
      }

      if (store?.receiptFooter) {
        doc.moveDown(1.5);
        doc.fontSize(9).font("Helvetica-Oblique").text(store.receiptFooter, 40, doc.y, { width: 515, align: "center" });
      }
      doc.end();
    });

    return { buffer, fileName: `Invoice-${order.orderNumber}.pdf` };
  }

  async generateCustomerStatementPdf(
    customerId: string,
    opts?: StatementFilterOptions
  ): Promise<{ buffer: Buffer; fileName: string }> {
    return await buildFilteredCustomerStatementPdf(customerId, opts);
  }
}
