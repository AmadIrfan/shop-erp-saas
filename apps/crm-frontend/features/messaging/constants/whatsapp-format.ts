import { formatLocalDate, formatLocalDateTime } from "@/lib/date-utils";
import type { PosOrderRecord, PosStoreInfo } from "@/features/pos/types";
import type { CustomerLedgerEntryRecord } from "@/features/customers/types";

function padRight(text: string, width: number): string {
  const s = text.length > width ? `${text.slice(0, width - 1)}…` : text;
  return s.padEnd(width, " ");
}

function padLeft(text: string, width: number): string {
  const s = text.length > width ? text.slice(0, width) : text;
  return s.padStart(width, " ");
}

export function formatWhatsappInvoiceTable(order: PosOrderRecord, store: PosStoreInfo | null): string {
  const sym = store?.currencySymbol || "Rs";
  const storeName = store?.storeName || "Our Store";
  const paid = Number(order.paidAmount) > 0 ? Number(order.paidAmount) : order.paymentStatus === "PAID" ? Number(order.total) : 0;
  const due = Number(order.balanceDue) > 0 ? Number(order.balanceDue) : Math.max(0, Number(order.total) - paid);
  const sep = "-".repeat(32);

  const rows = order.items.map((i) => {
    const lineTotal = (Number(i.unitPrice) * Number(i.quantity)).toFixed(0);
    return `${padRight(i.productName, 15)} ${padLeft(String(i.quantity), 4)} ${padLeft(lineTotal, 11)}`;
  });

  const tableLines = [
    `${padRight("Item", 15)} ${padLeft("Qty", 4)} ${padLeft(`Total(${sym})`, 11)}`,
    sep,
    ...rows,
    sep,
    `${padRight("TOTAL", 19)} ${padLeft(`${sym} ${Number(order.total).toFixed(2)}`, 12)}`,
    ...(paid > 0 ? [`${padRight("Paid", 19)} ${padLeft(`${sym} ${paid.toFixed(2)}`, 12)}`] : []),
    ...(due > 0.01 ? [`${padRight("Balance Due", 19)} ${padLeft(`${sym} ${due.toFixed(2)}`, 12)}`] : []),
  ];

  return [
    `*${storeName}* — Invoice #${order.orderNumber}`,
    `_${formatLocalDateTime(order.createdAt)}_`,
    "",
    "```",
    ...tableLines,
    "```",
    ...(store?.phone ? ["", `Queries: ${store.phone}`] : []),
    "Thank you for your business!",
  ].join("\n");
}

export function formatWhatsappReminderTable(
  name: string,
  balance: number,
  sym: string,
  store: PosStoreInfo | null,
  unpaid: PosOrderRecord[],
  ledger: CustomerLedgerEntryRecord[]
): string {
  const storeName = store?.storeName || "Our Store";
  const sep = "-".repeat(32);
  const recentDebits = ledger.filter((l) => l.transactionType === "DEBIT").slice(0, 5);

  const tableRows: string[] = [];
  if (unpaid.length > 0) {
    tableRows.push(`${padRight("Invoice", 12)} ${padRight("Date", 8)} ${padLeft(sym, 10)}`);
    tableRows.push(sep);
    unpaid.slice(0, 6).forEach((o) => {
      tableRows.push(`${padRight(`#${o.orderNumber}`, 12)} ${padRight(formatLocalDate(o.createdAt).slice(0, 8), 8)} ${padLeft(Number(o.total).toFixed(0), 10)}`);
    });
  } else if (recentDebits.length > 0) {
    tableRows.push(`${padRight("Entry", 20)} ${padLeft(sym, 11)}`);
    tableRows.push(sep);
    recentDebits.forEach((l) => {
      tableRows.push(`${padRight(l.notes || "Pending Bill", 20)} ${padLeft(Number(l.amount).toFixed(0), 11)}`);
    });
  }

  return [
    `Hello *${name}*,`,
    `Payment reminder from *${storeName}*.`,
    "",
    `*Total Pending Balance:* ${sym} ${balance.toFixed(2)}`,
    ...(tableRows.length > 0 ? ["", "```", ...tableRows, sep, `${padRight("TOTAL DUE", 20)} ${padLeft(`${sym} ${balance.toFixed(2)}`, 11)}`, "```"] : []),
    ...(store?.phone ? ["", `Contact: ${store.phone}`] : []),
    "Thank you!",
  ].join("\n");
}
