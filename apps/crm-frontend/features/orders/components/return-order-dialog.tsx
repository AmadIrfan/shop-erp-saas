"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/ui/labeled-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { createSalesReturnAction } from "@/features/pos/actions/customer-actions";
import type { PosOrderRecord } from "@/features/pos/types";

export interface ReturnOrderDialogProps {
  isOpen: boolean;
  order: PosOrderRecord;
  currencySymbol: string;
  onClose: () => void;
  onReturned: () => void;
}

const REFUND_OPTIONS = [
  { value: "CASH" as const, label: "Cash Refund", icon: "payments" },
  { value: "CUSTOMER_CREDIT" as const, label: "Customer Credit Note", icon: "account_balance_wallet" },
];

export function ReturnOrderDialog({ isOpen, order, currencySymbol, onClose, onReturned }: ReturnOrderDialogProps) {
  const [state, setState] = React.useState<{
    qtys: Record<string, number>;
    refundMethod: "CASH" | "CUSTOMER_CREDIT";
    reason: string;
    isSaving: boolean;
  }>({ qtys: {}, refundMethod: "CASH", reason: "", isSaving: false });

  const totalRefund = order.items.reduce((s, it) => {
    const q = state.qtys[it.id || ""] || 0;
    return s + q * (Number(it.unitPrice) || 0);
  }, 0);

  const handleSubmit = async () => {
    const items = Object.entries(state.qtys)
      .filter(([, q]) => q > 0)
      .map(([orderItemId, quantity]) => ({ orderItemId, quantity }));
    if (!items.length) return;
    setState((p) => ({ ...p, isSaving: true }));
    const res = await apiClient.execute(
      () => createSalesReturnAction({ orderId: order.id, refundMethod: state.refundMethod, reason: state.reason, items }),
      { loadingMessage: "Processing return & restoring stock...", successMessage: "Return processed" }
    );
    setState((p) => ({ ...p, isSaving: false }));
    if (res.success) {
      onReturned();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold">
            <GoogleIcon name="assignment_return" className="text-base text-primary" />
            <span>Return / Credit Note — #{order.orderNumber}</span>
          </DialogTitle>
          <DialogDescription>Select item quantities to return and restore to store inventory.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-xs">
          <div className="border border-border rounded-md divide-y divide-border/50 max-h-52 overflow-y-auto">
            {order.items.map((it) => {
              const id = it.id || "";
              const maxQty = Number(it.quantity) || 0;
              return (
                <div key={id || it.productId} className="flex items-center justify-between gap-2 px-3 py-2">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{it.productName}</p>
                    <p className="text-[11px] font-mono text-muted-foreground">Sold: {maxQty} {it.unitSymbol} • {currencySymbol} {Number(it.unitPrice).toFixed(2)}</p>
                  </div>
                  <Input
                    type="number"
                    min={0}
                    max={maxQty}
                    step="any"
                    value={state.qtys[id] ?? 0}
                    onChange={(e) => {
                      const v = Math.min(maxQty, Math.max(0, Number(e.target.value) || 0));
                      setState((p) => ({ ...p, qtys: { ...p.qtys, [id]: v } }));
                    }}
                    className="h-8 w-20 text-center font-mono text-xs"
                  />
                </div>
              );
            })}
          </div>

          <OptionButtonGroup
            label="Refund Method"
            value={state.refundMethod}
            options={order.customer ? REFUND_OPTIONS : [REFUND_OPTIONS[0]]}
            columns={2}
            onChange={(v) => setState((p) => ({ ...p, refundMethod: v }))}
          />

          <LabeledField label="Return Reason" optional>
            <Input value={state.reason} onChange={(e) => setState((p) => ({ ...p, reason: e.target.value }))} placeholder="Damaged, wrong size, customer exchange..." className="h-8 text-xs" />
          </LabeledField>

          <div className="flex items-center justify-between px-3 py-2 rounded-md bg-muted/30 border border-border font-mono font-bold">
            <span>Total Refund / Credit</span>
            <span className="text-primary">{currencySymbol} {totalRefund.toFixed(2)}</span>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" size="sm" disabled={state.isSaving || totalRefund <= 0} onClick={() => void handleSubmit()}>
            <GoogleIcon name="assignment_return" className="text-sm" /><span>{state.isSaving ? "Processing..." : "Confirm Return"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
