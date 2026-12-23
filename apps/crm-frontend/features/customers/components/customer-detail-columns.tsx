import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { DataTableColumn } from "@/components/ui/data-table";
import { formatLocalDate, formatLocalDateTime } from "@/lib/date-utils";
import type { PosOrderRecord, PosStoreInfo } from "@/features/pos/types";
import type { CustomerActivityRecord, CustomerLedgerEntryRecord, CustomerMessageLogRecord } from "../types";

export function buildPendingReminderText(
  name: string,
  balance: number,
  sym: string,
  store: PosStoreInfo | null,
  unpaid: PosOrderRecord[],
  ledger: CustomerLedgerEntryRecord[]
) {
  const storeName = store?.storeName || "Our Store";
  const lines = [
    `Hello ${name},`,
    `This is a gentle payment reminder from *${storeName}*.`,
    ``,
    `*Total Pending Balance:* ${sym} ${balance.toFixed(2)}`,
  ];
  const recentDebits = ledger.filter((l) => l.transactionType === "DEBIT").slice(0, 4);
  if (unpaid.length > 0) {
    lines.push(``, `*Unpaid Invoices:*`);
    unpaid.slice(0, 5).forEach((o) => lines.push(`• #${o.orderNumber} (${formatLocalDate(o.createdAt)}): ${sym} ${Number(o.total).toFixed(2)}`));
  } else if (recentDebits.length > 0) {
    lines.push(``, `*Recent Pending Entries:*`);
    recentDebits.forEach((l) => lines.push(`• ${l.notes || "Pending Bill"}: ${sym} ${Number(l.amount).toFixed(2)}`));
  }
  if (store?.phone) lines.push(``, `For payment or queries, please contact: ${store.phone}`);
  lines.push(`Thank you!`);
  return lines.join("\n");
}

export function buildCustomerDetailColumns(params: {
  sym: string;
  showWhatsapp?: boolean;
  onOpenOrder: (id: string) => void;
  onCollectPayment: () => void;
  onSendWhatsappInvoice: (inv: PosOrderRecord) => void;
  onPrintReceipt: (inv: PosOrderRecord) => void;
}) {
  const { sym, showWhatsapp = false, onOpenOrder, onCollectPayment, onSendWhatsappInvoice, onPrintReceipt } = params;

  const invoiceColumns: Array<DataTableColumn<PosOrderRecord>> = [
    { key: "orderNumber", header: "Invoice #", render: (inv) => <Button type="button" variant="ghost" size="sm" onClick={() => onOpenOrder(inv.id)} className="h-auto p-0 font-mono font-bold text-primary">{inv.orderNumber}</Button> },
    { key: "date", header: "Date", render: (inv) => <span className="text-[11px] text-muted-foreground">{formatLocalDate(inv.createdAt)}</span> },
    { key: "payStatus", header: "Payment", render: (inv) => <Badge variant={inv.paymentStatus === "PAID" ? "secondary" : "destructive"} className="text-[10px]">{inv.paymentStatus || "PAID"}</Badge> },
    { key: "channel", header: "Method & Ref", render: (inv) => <span className="font-mono text-[11px]">{inv.paymentMethod}{inv.payments.map((p) => p.reference).filter(Boolean).join(", ") ? ` • ${inv.payments.map((p) => p.reference).filter(Boolean).join(", ")}` : ""}</span> },
    { key: "total", header: "Total", align: "right", render: (inv) => <span className="font-mono font-semibold tabular-nums">{sym} {Number(inv.total).toFixed(2)}</span> },
    { key: "actions", header: "Actions", align: "right", render: (inv) => (
      <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        {inv.paymentStatus !== "PAID" && (
          <Button type="button" variant="outline" size="sm" onClick={onCollectPayment} title="Collect Payment"><GoogleIcon name="payments" className="text-sm text-emerald-600" /></Button>
        )}
        {showWhatsapp && (
          <Button type="button" variant="outline" size="sm" onClick={() => onSendWhatsappInvoice(inv)} title="Send Invoice via WhatsApp (PDF)"><GoogleIcon name="whatsapp" className="text-sm text-emerald-600" /></Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={() => onPrintReceipt(inv)} title="Print Receipt"><GoogleIcon name="print" className="text-sm" /></Button>
      </div>
    ) },
  ];

  const ledgerColumns: Array<DataTableColumn<CustomerLedgerEntryRecord>> = [
    { key: "time", header: "Date", render: (l) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(l.createdAt)}</span> },
    { key: "type", header: "Type", render: (l) => <Badge variant={l.transactionType === "DEBIT" ? "destructive" : "secondary"} className="text-[10px]">{l.transactionType === "DEBIT" ? "BILL / DUE" : "PAYMENT"}</Badge> },
    { key: "method", header: "Method", render: (l) => <span className="font-mono text-[11px]">{l.paymentMethod || "—"}</span> },
    { key: "notes", header: "Details", render: (l) => <span className="text-xs truncate max-w-[200px] block">{l.notes || "—"}</span> },
    { key: "amount", header: "Amount", align: "right", render: (l) => <span className={`font-mono font-semibold tabular-nums ${l.transactionType === "DEBIT" ? "text-destructive" : "text-emerald-600"}`}>{l.transactionType === "DEBIT" ? "+" : "-"}{sym} {Number(l.amount).toFixed(2)}</span> },
    { key: "bal", header: "Balance", align: "right", render: (l) => <span className="font-mono font-bold tabular-nums">{sym} {Number(l.runningBalance).toFixed(2)}</span> },
  ];

  const messageColumns: Array<DataTableColumn<CustomerMessageLogRecord>> = [
    { key: "time", header: "Time", render: (m) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(m.createdAt)}</span> },
    { key: "channel", header: "Channel", render: (m) => <Badge variant="outline" className="text-[10px] font-mono">{m.channel}</Badge> },
    { key: "recipient", header: "Recipient", render: (m) => <span className="font-mono text-[11px]">{m.recipient}</span> },
    { key: "body", header: "Message", render: (m) => <span className="truncate max-w-[220px] block">{m.subject ? `${m.subject}: ` : ""}{m.messageBody}</span> },
    { key: "status", header: "Status", render: (m) => <Badge variant={m.status === "SENT" ? "secondary" : "destructive"} className="text-[10px]">{m.status}</Badge> },
  ];

  const activityColumns: Array<DataTableColumn<CustomerActivityRecord>> = [
    { key: "time", header: "Time", render: (a) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(a.createdAt)}</span> },
    { key: "who", header: "By", render: (a) => <span className="font-medium">{a.performedByName}</span> },
    { key: "action", header: "Action", render: (a) => <Badge variant="outline" className="text-[10px] font-mono">{a.actionType}{a.fieldName ? ` • ${a.fieldName}` : ""}</Badge> },
    { key: "oldValue", header: "Previous", render: (a) => <span className="text-muted-foreground truncate max-w-[120px] block">{a.oldValue || "—"}</span> },
    { key: "newValue", header: "Updated", render: (a) => <span className="truncate max-w-[140px] block">{a.newValue || a.notes || "—"}</span> },
  ];

  return { invoiceColumns, ledgerColumns, messageColumns, activityColumns };
}
