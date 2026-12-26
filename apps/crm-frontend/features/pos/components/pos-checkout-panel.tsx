"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { PosDenomination, PosPaymentEntry, PosPaymentMethod } from "../types";

export interface PosCheckoutPanelProps {
  currencySymbol: string;
  subtotal: number;
  taxTotal: number;
  discount: number;
  grandTotal: number;
  payments: PosPaymentEntry[];
  paymentMethods: PosPaymentMethod[];
  denominations: PosDenomination[];
  holdNote: string;
  heldCount: number;
  cartEmpty: boolean;
  onDiscountChange: (d: number) => void;
  onHoldNoteChange: (note: string) => void;
  onAddTender: (method: PosPaymentMethod, amount: number) => void;
  onRemoveTender: (id: string) => void;
  onOpenHeld: () => void;
  onHoldOrder: () => void;
  onCompleteOrder: () => void;
  onSendPayLater: () => void;
  onClearCart: () => void;
}

export function PosCheckoutPanel({
  currencySymbol,
  subtotal,
  taxTotal,
  discount,
  grandTotal,
  payments,
  paymentMethods,
  denominations,
  holdNote,
  heldCount,
  cartEmpty,
  onDiscountChange,
  onHoldNoteChange,
  onAddTender,
  onRemoveTender,
  onOpenHeld,
  onHoldOrder,
  onCompleteOrder,
  onSendPayLater,
  onClearCart,
}: PosCheckoutPanelProps) {
  const [state, setState] = React.useState<{ customAmount: string }>({ customAmount: "" });
  const paidTotal = payments.reduce((s, p) => s + p.amount, 0);
  const remaining = Math.max(0, grandTotal - paidTotal);
  const changeDue = Math.max(0, paidTotal - grandTotal);

  return (
    <div className="space-y-3">
      {/* Totals & Remaining Balance */}
      <Card className="p-3.5 bg-card border-border rounded-md space-y-2.5">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Bill Summary</span>
          <Button type="button" variant="outline" size="sm" onClick={onOpenHeld}>
            <GoogleIcon name="pause_circle" className="text-sm text-primary" />
            <span>Held ({heldCount})</span>
          </Button>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-mono">{currencySymbol} {subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span className="font-mono">{currencySymbol} {taxTotal.toFixed(2)}</span></div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Discount ({currencySymbol})</span>
            <Input type="number" min={0} value={discount} onChange={(e) => onDiscountChange(Math.max(0, Number(e.target.value) || 0))} className="h-7 w-24 text-right font-mono text-xs" />
          </div>
          <div className="flex justify-between pt-2 border-t border-border font-bold text-base">
            <span>Grand Total</span>
            <span className="font-mono text-primary">{currencySymbol} {grandTotal.toFixed(2)}</span>
          </div>
        </div>

        <div className="p-2.5 rounded-md bg-muted/40 border border-border flex items-center justify-between">
          <span className="text-xs font-semibold">{remaining > 0 ? "Remaining Balance" : "Change Due"}</span>
          <span className={`font-mono text-lg font-bold ${remaining > 0 ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}`}>
            {currencySymbol} {(remaining > 0 ? remaining : changeDue).toFixed(2)}
          </span>
        </div>
      </Card>

      {/* Split Payment Tenders */}
      <Card className="p-3.5 bg-card border-border rounded-md space-y-2.5">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Split Payment Tenders</span>
          <Input
            type="number"
            min={0}
            value={state.customAmount}
            onChange={(e) => setState({ customAmount: e.target.value })}
            placeholder={remaining > 0 ? remaining.toFixed(2) : "Amount"}
            className="h-7 w-28 text-right font-mono text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {paymentMethods.map((m) => (
            <Button
              key={m.id}
              type="button"
              variant="outline"
              size="sm"
              disabled={cartEmpty}
              onClick={() => {
                const amt = Number(state.customAmount) > 0 ? Number(state.customAmount) : remaining;
                onAddTender(m, amt);
                setState({ customAmount: "" });
              }}
            >
              <DynamicIcon name={m.icon || "payments"} className="text-sm text-primary" />
              <span>{m.displayName}</span>
            </Button>
          ))}
        </div>

        {denominations.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {denominations.slice(0, 6).map((d) => {
              const cashMethod = paymentMethods.find((m) => m.code === "CASH") || paymentMethods[0];
              if (!cashMethod) return null;
              return (
                <Button key={d.id} type="button" variant="secondary" size="sm" disabled={cartEmpty} onClick={() => onAddTender(cashMethod, Number(d.value))}>
                  {d.label}
                </Button>
              );
            })}
          </div>
        )}

        {payments.length > 0 && (
          <div className="space-y-1 pt-1 border-t border-border/60">
            {payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-xs">
                <Badge variant="outline" className="text-[10px]">{p.displayName}</Badge>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-semibold">{currencySymbol} {p.amount.toFixed(2)}</span>
                  <Button type="button" variant="ghost" size="icon" className="h-5 w-5" onClick={() => onRemoveTender(p.id)}>
                    <GoogleIcon name="close" className="text-xs" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Hold & Checkout Actions */}
      <Card className="p-3.5 bg-card border-border rounded-md space-y-2.5">
        <Input value={holdNote} onChange={(e) => onHoldNoteChange(e.target.value)} placeholder="Customer / Hold tag (optional)..." className="h-8 text-xs" />
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" size="sm" disabled={cartEmpty} onClick={onHoldOrder}>
            <GoogleIcon name="pause" className="text-sm" /><span>Hold Bill</span>
          </Button>
          <Button type="button" variant="ghost" size="sm" disabled={cartEmpty} onClick={onClearCart}>
            <GoogleIcon name="delete" className="text-sm" /><span>Clear (Esc)</span>
          </Button>
        </div>
        <Button type="button" size="lg" className="w-full" disabled={cartEmpty || remaining > 0.01} onClick={onCompleteOrder}>
          <GoogleIcon name="print" className="text-base" />
          <span>Pay Now &amp; Send to Collector (Ctrl+S)</span>
        </Button>
        <Button type="button" variant="secondary" size="sm" className="w-full" disabled={cartEmpty} onClick={onSendPayLater}>
          <GoogleIcon name="local_shipping" className="text-sm" />
          <span>Send to Collector (Pay on Delivery)</span>
        </Button>
      </Card>
    </div>
  );
}
