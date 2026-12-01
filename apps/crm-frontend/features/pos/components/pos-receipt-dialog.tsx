"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { PosOrderRecord, PosStoreInfo } from "../types";

export interface PosReceiptDialogProps {
  order: PosOrderRecord | null;
  store: PosStoreInfo | null;
  autoPrint?: boolean;
  onClose: () => void;
}

const PRINT_FORMAT_OPTIONS = [
  { value: "THERMAL" as const, label: "80mm Thermal", icon: "receipt" },
  { value: "STANDARD" as const, label: "Standard Invoice", icon: "description" },
];

export function PosReceiptDialog({ order, store, autoPrint, onClose }: PosReceiptDialogProps) {
  const [state, setState] = React.useState<{ format: "THERMAL" | "STANDARD" }>({ format: "THERMAL" });

  React.useEffect(() => {
    if (order && autoPrint) {
      const t = setTimeout(() => window.print(), 250);
      return () => clearTimeout(t);
    }
  }, [order, autoPrint]);

  if (!order) return null;
  const sym = store?.currencySymbol || "Rs";

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={state.format === "STANDARD" ? "max-w-lg" : "max-w-sm"}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GoogleIcon name="receipt_long" className="text-primary text-lg" />
            Print Preview &amp; Invoice
          </DialogTitle>
        </DialogHeader>

        <OptionButtonGroup value={state.format} options={PRINT_FORMAT_OPTIONS} onChange={(v) => setState({ format: v })} />

        <div className={`p-4 bg-white text-zinc-900 rounded-md border border-border space-y-2 ${state.format === "THERMAL" ? "font-mono text-[11px]" : "font-sans text-xs"}`}>
          <div className="text-center border-b border-dashed border-zinc-400 pb-2">
            <p className="font-bold text-sm">{store?.storeName || "Store POS"}</p>
            {store?.phone && <p>Tel: {store.phone}</p>}
            {store?.taxRegistrationNumber && <p>Tax #: {store.taxRegistrationNumber}</p>}
            <p className="mt-1 font-bold">Invoice #: {order.orderNumber}</p>
            <p>{new Date(order.createdAt).toLocaleString()}</p>
          </div>

          {order.customer && (
            <div className="border-b border-dashed border-zinc-400 pb-1.5 text-[10px]">
              <p className="font-bold">Customer: {order.customer.name}</p>
              {order.customer.phone && <p>Phone: {order.customer.phone}</p>}
              {order.customer.cnic && <p>CNIC: {order.customer.cnic}</p>}
              {order.customer.email && <p>Email: {order.customer.email}</p>}
            </div>
          )}

          <div className="space-y-1 border-b border-dashed border-zinc-400 pb-2">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span className="truncate">{item.productName} ({item.quantity} {item.unitSymbol})</span>
                <span className="shrink-0">{sym} {Number(item.lineTotal).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-0.5 border-b border-dashed border-zinc-400 pb-2">
            <div className="flex justify-between"><span>Subtotal</span><span>{sym} {Number(order.subtotal).toFixed(2)}</span></div>
            {Number(order.tax) > 0 && <div className="flex justify-between"><span>Tax</span><span>{sym} {Number(order.tax).toFixed(2)}</span></div>}
            {Number(order.discount) > 0 && <div className="flex justify-between"><span>Discount</span><span>-{sym} {Number(order.discount).toFixed(2)}</span></div>}
            <div className="flex justify-between font-bold text-xs pt-1"><span>TOTAL</span><span>{sym} {Number(order.total).toFixed(2)}</span></div>
          </div>

          <div className="space-y-0.5">
            {order.payments.map((p, idx) => (
              <div key={idx} className="flex justify-between">
                <span>Paid ({p.paymentMethodCode}{p.reference ? ` • ${p.reference}` : ""})</span>
                <span>{sym} {Number(p.amount).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold"><span>Change</span><span>{sym} {Number(order.changeGiven).toFixed(2)}</span></div>
            {order.notes && <p className="pt-1 text-[10px] italic">Note: {order.notes}</p>}
            <p className="text-center pt-2 text-[10px]">Cashier: {order.cashierName || "Staff"} • Thank you!</p>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
            <GoogleIcon name="print" className="text-sm" /><span>Print</span>
          </Button>
          <Button type="button" size="sm" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
