"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDateTime } from "@/lib/date-utils";
import { kickCashDrawerClient, printWithSettings } from "@/lib/print-client";
import { fetchPosMetadataAction } from "../actions";
import { MessageComposerDialog } from "@/features/messaging/components/message-composer-dialog";
import { canSendWhatsapp, useWhatsappConnection } from "@/features/messaging/hooks/use-whatsapp-connection";
import type { PosOrderRecord, PosStoreInfo } from "../types";

export interface PosReceiptDialogProps {
  order: PosOrderRecord | null;
  store: PosStoreInfo | null;
  autoPrint?: boolean;
  onClose: () => void;
}

export function PosReceiptDialog({ order, store, autoPrint, onClose }: PosReceiptDialogProps) {
  const [state, setState] = React.useState<{ isWhatsappOpen: boolean; liveStore: PosStoreInfo | null }>({
    isWhatsappOpen: false,
    liveStore: null,
  });
  const { isWhatsappConnected } = useWhatsappConnection();
  const showWhatsapp = canSendWhatsapp(isWhatsappConnected, order?.customer?.whatsappNumber);

  React.useEffect(() => {
    if (!order) return;
    let cancelled = false;
    void fetchPosMetadataAction().then((res) => {
      if (!cancelled && res.success && res.data?.store) {
        setState((p) => ({ ...p, liveStore: res.data!.store }));
      }
    });
    return () => { cancelled = true; };
  }, [order]);

  const activeStore = state.liveStore || store;

  React.useEffect(() => {
    if (order && autoPrint) {
      const t = setTimeout(() => void printWithSettings(activeStore), 250);
      return () => clearTimeout(t);
    }
  }, [order, autoPrint, activeStore]);

  if (!order) return null;
  const isStandardA4 = activeStore?.defaultPrintFormat === "STANDARD_A4";
  const sym = activeStore?.currencySymbol || "Rs";
  const widthLabel = activeStore?.thermalPaperWidth || "80mm";
  const thermalMaxW = widthLabel === "58mm" ? "max-w-[240px]" : widthLabel === "84mm" ? "max-w-[340px]" : "max-w-[320px]";
  const showPhone = activeStore?.showStorePhone ?? true;
  const showTax = activeStore?.showTaxNumber ?? true;
  const showCashier = activeStore?.showCashierName ?? true;
  const showNotes = activeStore?.showInvoiceNotes ?? true;

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={isStandardA4 ? "max-w-lg" : "max-w-sm"}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold">
            <GoogleIcon name="receipt_long" className="text-primary text-base" />
            <span>Print Preview ({isStandardA4 ? "Standard A4" : widthLabel})</span>
          </DialogTitle>
        </DialogHeader>

        <div className={`mx-auto w-full p-4 bg-white text-zinc-900 rounded-md border border-border space-y-2.5 ${isStandardA4 ? "font-sans text-xs" : `${thermalMaxW} font-mono text-[11px]`}`}>
          <div className="text-center border-b border-dashed border-zinc-400 pb-2 space-y-0.5">
            {activeStore?.receiptHeader && <p className="text-[10px] text-zinc-600">{activeStore.receiptHeader}</p>}
            <p className="font-bold text-sm tracking-tight">{activeStore?.storeName || "Store POS"}</p>
            {showPhone && activeStore?.phone && <p className="text-[10px] text-zinc-600">Tel: {activeStore.phone}</p>}
            {showTax && activeStore?.taxRegistrationNumber && <p className="text-[10px] text-zinc-600">Tax #: {activeStore.taxRegistrationNumber}</p>}
          </div>

          <div className="grid grid-cols-2 gap-2 border-b border-dashed border-zinc-400 pb-2 text-[10px]">
            <div className="space-y-0.5">
              <p><span className="text-zinc-500">Invoice:</span> <span className="font-bold">#{order.orderNumber}</span></p>
              <p className="text-zinc-600">{formatLocalDateTime(order.createdAt)}</p>
            </div>
            <div className="text-right space-y-0.5">
              <p className="font-bold truncate">{order.customer?.name || "Walk-in Customer"}</p>
              {order.customer?.phone && <p className="text-zinc-600">{order.customer.phone}</p>}
            </div>
          </div>

          <div className="border-b border-dashed border-zinc-400 pb-2">
            <div className="grid grid-cols-12 gap-1 text-[10px] font-bold text-zinc-500 border-b border-zinc-300 pb-1 mb-1">
              <span className="col-span-6">ITEM</span>
              <span className="col-span-2 text-right">QTY</span>
              <span className="col-span-4 text-right">AMOUNT</span>
            </div>
            <div className="space-y-1">
              {order.items.map((item, idx) => {
                const baseTotal = Number(item.quantity) * Number(item.unitPrice || 0);
                const displayAmt = baseTotal > 0 ? baseTotal : Number(item.lineTotal);
                return (
                  <div key={idx} className="grid grid-cols-12 gap-1 items-start">
                    <span className="col-span-6 break-words leading-tight">{item.productName}</span>
                    <span className="col-span-2 text-right whitespace-nowrap">{item.quantity}{item.unitSymbol ? ` ${item.unitSymbol}` : ""}</span>
                    <span className="col-span-4 text-right font-semibold whitespace-nowrap">{sym} {displayAmt.toFixed(2)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-0.5 border-b border-dashed border-zinc-400 pb-2">
            <div className="flex justify-between"><span>Subtotal</span><span>{sym} {Number(order.subtotal).toFixed(2)}</span></div>
            {Number(order.tax) > 0 && <div className="flex justify-between"><span>Tax</span><span>{sym} {Number(order.tax).toFixed(2)}</span></div>}
            {Number(order.discount) > 0 && <div className="flex justify-between"><span>Discount</span><span>-{sym} {Number(order.discount).toFixed(2)}</span></div>}
            <div className="flex justify-between font-bold text-xs pt-1 border-t border-zinc-300"><span>TOTAL</span><span>{sym} {Number(order.total).toFixed(2)}</span></div>
          </div>

          <div className="space-y-0.5">
            {order.payments.map((p, idx) => (
              <div key={idx} className="flex justify-between">
                <span>Paid ({p.paymentMethodCode}{p.reference ? ` • ${p.reference}` : ""})</span>
                <span>{sym} {Number(p.amount).toFixed(2)}</span>
              </div>
            ))}
            {Number(order.changeGiven) > 0 && <div className="flex justify-between font-bold"><span>Change</span><span>{sym} {Number(order.changeGiven).toFixed(2)}</span></div>}
            {Number(order.balanceDue) > 0.01 && (
              <div className="flex justify-between font-bold border-t border-dashed border-zinc-400 pt-1">
                <span>BALANCE DUE</span>
                <span>{sym} {Number(order.balanceDue).toFixed(2)}</span>
              </div>
            )}
            {showNotes && order.notes && <p className="pt-1 text-[10px] italic">Note: {order.notes}</p>}
            <p className="text-center pt-2 text-[10px] text-zinc-600">
              {showCashier ? `Cashier: ${order.cashierName || "Admin"} • ` : ""}{activeStore?.receiptFooter || "Thank you!"}
            </p>
          </div>
        </div>

        <DialogFooter>
          {order.id !== "preview" && showWhatsapp && (
            <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isWhatsappOpen: true }))}>
              <GoogleIcon name="whatsapp" className="text-sm text-emerald-600" /><span>WhatsApp (PDF)</span>
            </Button>
          )}
          {activeStore?.thermalPrinterName && (
            <Button type="button" variant="outline" size="sm" onClick={() => void kickCashDrawerClient(activeStore.thermalPrinterName)}>
              <GoogleIcon name="point_of_sale" className="text-sm" /><span>Kick Drawer</span>
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => void printWithSettings(activeStore)}>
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
          storeName={activeStore?.storeName}
          onClose={() => setState((p) => ({ ...p, isWhatsappOpen: false }))}
        />
      )}
    </Dialog>
  );
}
