"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDateTime } from "@/lib/date-utils";
import { MessageComposerDialog } from "@/features/messaging/components/message-composer-dialog";
import { canSendWhatsapp, useWhatsappConnection } from "@/features/messaging/hooks/use-whatsapp-connection";
import { PosInvoiceCode } from "./pos-invoice-code";
import type { PosOrderRecord, PosStoreInfo } from "../types";

export interface PosReceiptDialogProps {
  order: PosOrderRecord | null;
  store: PosStoreInfo | null;
  autoPrint?: boolean;
  onClose: () => void;
}

const PRINT_FORMAT_OPTIONS = [
  { value: "THERMAL" as const, label: "Thermal Roll", icon: "receipt" },
  { value: "STANDARD" as const, label: "Standard A4", icon: "description" },
];

export function PosReceiptDialog({ order, store, autoPrint, onClose }: PosReceiptDialogProps) {
  const defaultFmt = store?.defaultPrintFormat === "STANDARD_A4" ? "STANDARD" : "THERMAL";
  const [state, setState] = React.useState<{ format: "THERMAL" | "STANDARD"; isWhatsappOpen: boolean }>({ format: defaultFmt, isWhatsappOpen: false });
  const { isWhatsappConnected } = useWhatsappConnection();
  const showWhatsapp = canSendWhatsapp(isWhatsappConnected, order?.customer?.whatsappNumber);

  React.useEffect(() => {
    if (order && autoPrint) {
      const t = setTimeout(() => window.print(), 250);
      return () => clearTimeout(t);
    }
  }, [order, autoPrint]);

  if (!order) return null;
  const sym = store?.currencySymbol || "Rs";
  const widthLabel = store?.thermalPaperWidth || "84mm";
  const showPhone = store?.showStorePhone ?? true;
  const showTax = store?.showTaxNumber ?? true;
  const showCashier = store?.showCashierName ?? true;
  const showNotes = store?.showInvoiceNotes ?? true;

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={state.format === "STANDARD" ? "max-w-lg" : "max-w-sm"}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GoogleIcon name="receipt_long" className="text-primary text-lg" />
            Print Preview ({state.format === "THERMAL" ? widthLabel : "A4"})
          </DialogTitle>
        </DialogHeader>

        <OptionButtonGroup value={state.format} options={PRINT_FORMAT_OPTIONS} onChange={(v) => setState((p) => ({ ...p, format: v }))} />

        <div className={`p-4 bg-white text-zinc-900 rounded-md border border-border space-y-2 ${state.format === "THERMAL" ? "font-mono text-[11px]" : "font-sans text-xs"}`}>
          <div className="text-center border-b border-dashed border-zinc-400 pb-2 space-y-1">
            <p className="font-bold text-sm">{store?.storeName || "Store POS"}</p>
            {showPhone && store?.phone && <p>Tel: {store.phone}</p>}
            {showTax && store?.taxRegistrationNumber && <p>Tax #: {store.taxRegistrationNumber}</p>}
            <PosInvoiceCode value={order.orderNumber} mode={store?.invoiceCodeType} />
            <p>{formatLocalDateTime(order.createdAt)}</p>
          </div>

          {order.customer && (
            <div className="border-b border-dashed border-zinc-400 pb-1.5 text-[10px]">
              <p className="font-bold">Customer: {order.customer.name}</p>
              <p>Customer ID: {order.customer.id.slice(0, 8).toUpperCase()}</p>
              {order.customer.phone && <p>Phone: {order.customer.phone}</p>}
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
            {Number(order.balanceDue) > 0.01 && (
              <div className="flex justify-between font-bold border-t border-dashed border-zinc-400 pt-1">
                <span>REMAINING BALANCE DUE</span>
                <span>{sym} {Number(order.balanceDue).toFixed(2)}</span>
              </div>
            )}
            {showNotes && order.notes && <p className="pt-1 text-[10px] italic">Note: {order.notes}</p>}
            <p className="text-center pt-2 text-[10px]">{showCashier ? `Cashier: ${order.cashierName || "Admin"} • ` : ""}Thank you!</p>
          </div>
        </div>

        <DialogFooter>
          {order.id !== "preview" && showWhatsapp && (
            <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isWhatsappOpen: true }))}>
              <GoogleIcon name="whatsapp" className="text-sm text-emerald-600" /><span>WhatsApp (PDF)</span>
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
            <GoogleIcon name="print" className="text-sm" /><span>Print</span>
          </Button>
          <Button type="button" size="sm" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
      {order.id !== "preview" && (
        <MessageComposerDialog
          isOpen={state.isWhatsappOpen}
          initialChannel="WHATSAPP"
          customerId={order.customer?.id}
          orderId={order.id}
          invoiceNumber={order.orderNumber}
          totalAmount={`${sym} ${Number(order.total).toFixed(2)}`}
          paymentStatus={order.paymentStatus}
          customerName={order.customer?.name || "Customer"}
          phone={order.customer?.phone}
          whatsappNumber={order.customer?.whatsappNumber}
          email={order.customer?.email}
          storeName={store?.storeName}
          onClose={() => setState((p) => ({ ...p, isWhatsappOpen: false }))}
        />
      )}
    </Dialog>
  );
}
