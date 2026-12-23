"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDateTime } from "@/lib/date-utils";
import type { CustomerActivityRecord, CustomerLedgerEntryRecord, CustomerMessageLogRecord } from "../types";

export type CustomerDetailRecordSelection =
  | { kind: "LEDGER"; item: CustomerLedgerEntryRecord }
  | { kind: "MESSAGE"; item: CustomerMessageLogRecord }
  | { kind: "ACTIVITY"; item: CustomerActivityRecord }
  | null;

interface CustomerRecordDetailDialogProps {
  record: CustomerDetailRecordSelection;
  currencySymbol: string;
  onClose: () => void;
  onOpenOrder: (orderId: string) => void;
}

export function CustomerRecordDetailDialog({
  record,
  currencySymbol,
  onClose,
  onOpenOrder,
}: CustomerRecordDetailDialogProps) {
  if (!record) return null;

  const linkedOrderId = record.kind !== "ACTIVITY" ? record.item.orderId : null;

  return (
    <Dialog open={Boolean(record)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold">
            <GoogleIcon
              name={record.kind === "LEDGER" ? "account_balance_wallet" : record.kind === "MESSAGE" ? "chat" : "history"}
              className="text-base text-primary"
            />
            <span>
              {record.kind === "LEDGER"
                ? record.item.transactionType === "CREDIT" ? "Payment Receipt Details" : "Ledger Entry Details"
                : record.kind === "MESSAGE"
                  ? "Message Delivery Details"
                  : "Activity Audit Details"}
            </span>
          </DialogTitle>
        </DialogHeader>

        {record.kind === "LEDGER" && (
          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-md border border-border bg-muted/20">
              <div><span className="text-[10px] text-muted-foreground uppercase block">Type</span><Badge variant={record.item.transactionType === "DEBIT" ? "destructive" : "secondary"} className="text-[10px] mt-0.5">{record.item.transactionType === "DEBIT" ? "BILL / DUE" : "PAYMENT"}</Badge></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Date &amp; Time</span><span className="font-mono">{formatLocalDateTime(record.item.createdAt)}</span></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Amount</span><span className="font-mono font-bold text-sm">{currencySymbol} {Number(record.item.amount).toFixed(2)}</span></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Running Balance</span><span className="font-mono font-bold text-sm">{currencySymbol} {Number(record.item.runningBalance).toFixed(2)}</span></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Payment Method</span><span className="font-mono">{record.item.paymentMethod || "—"}</span></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Entry ID</span><span className="font-mono">{record.item.id.slice(0, 12)}</span></div>
            </div>
            <div><span className="text-[10px] text-muted-foreground uppercase font-semibold block mb-1">Details / Notes</span><p className="p-2.5 rounded-md border border-border bg-card whitespace-pre-wrap">{record.item.notes || "No notes recorded."}</p></div>
          </div>
        )}

        {record.kind === "MESSAGE" && (
          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-md border border-border bg-muted/20">
              <div><span className="text-[10px] text-muted-foreground uppercase block">Channel &amp; Status</span><div className="flex items-center gap-1 mt-0.5"><Badge variant="outline" className="text-[10px] font-mono">{record.item.channel}</Badge><Badge variant={record.item.status === "SENT" ? "secondary" : "destructive"} className="text-[10px]">{record.item.status}</Badge></div></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Sent At</span><span className="font-mono">{formatLocalDateTime(record.item.createdAt)}</span></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Recipient</span><span className="font-mono break-all">{record.item.recipient}</span></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Sent By</span><span>{record.item.sentByName}</span></div>
            </div>
            {record.item.subject && <div><span className="text-[10px] text-muted-foreground uppercase font-semibold block mb-1">Subject</span><p className="p-2 rounded-md border border-border bg-card font-medium">{record.item.subject}</p></div>}
            <div><span className="text-[10px] text-muted-foreground uppercase font-semibold block mb-1">Full Message</span><p className="p-2.5 rounded-md border border-border bg-card whitespace-pre-wrap max-h-48 overflow-y-auto">{record.item.messageBody}</p></div>
            {record.item.errorMessage && <p className="p-2 rounded-md border border-destructive/30 bg-destructive/10 text-destructive">{record.item.errorMessage}</p>}
          </div>
        )}

        {record.kind === "ACTIVITY" && (
          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-md border border-border bg-muted/20">
              <div><span className="text-[10px] text-muted-foreground uppercase block">Action</span><Badge variant="outline" className="text-[10px] font-mono mt-0.5">{record.item.actionType}{record.item.fieldName ? ` • ${record.item.fieldName}` : ""}</Badge></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Timestamp</span><span className="font-mono">{formatLocalDateTime(record.item.createdAt)}</span></div>
              <div><span className="text-[10px] text-muted-foreground uppercase block">Performed By</span><span className="font-medium">{record.item.performedByName}</span></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><span className="text-[10px] text-muted-foreground uppercase font-semibold block mb-1">Previous Value</span><p className="p-2 rounded-md border border-border bg-card break-words">{record.item.oldValue || "—"}</p></div>
              <div><span className="text-[10px] text-muted-foreground uppercase font-semibold block mb-1">Updated Value</span><p className="p-2 rounded-md border border-border bg-card break-words">{record.item.newValue || "—"}</p></div>
            </div>
            {record.item.notes && <div><span className="text-[10px] text-muted-foreground uppercase font-semibold block mb-1">Notes</span><p className="p-2 rounded-md border border-border bg-card whitespace-pre-wrap">{record.item.notes}</p></div>}
          </div>
        )}

        <DialogFooter>
          {linkedOrderId && (
            <Button type="button" variant="outline" size="sm" onClick={() => { onClose(); onOpenOrder(linkedOrderId); }}>
              <GoogleIcon name="receipt_long" className="text-sm" /><span>Open Linked Invoice</span>
            </Button>
          )}
          <Button type="button" size="sm" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
