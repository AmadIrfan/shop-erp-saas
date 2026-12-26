"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LabeledField } from "@/components/ui/labeled-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { PosDenomination, PosPaymentEntry, PosPaymentMethod } from "../types";

const BILLING_MODE_OPTIONS = [
  { value: "PAY_NOW" as const, label: "Pay Now", description: "Collect payment at counter", icon: "payments" },
  { value: "PAY_ON_DELIVERY" as const, label: "Pay on Delivery", description: "Send to collector first", icon: "local_shipping" },
];

export interface PosFinalizePaymentSectionProps {
  currencySymbol: string;
  grandTotal: number;
  billingMode: "PAY_NOW" | "PAY_ON_DELIVERY";
  selectedCode: string;
  amountInput: string;
  referenceInput: string;
  payments: PosPaymentEntry[];
  paymentMethods: PosPaymentMethod[];
  denominations: PosDenomination[];
  onBillingModeChange: (mode: "PAY_NOW" | "PAY_ON_DELIVERY") => void;
  onSelectMethod: (code: string) => void;
  onAmountChange: (val: string) => void;
  onReferenceChange: (val: string) => void;
  onAddSplit: () => void;
}

export function PosFinalizePaymentSection({
  currencySymbol, grandTotal, billingMode, selectedCode, amountInput, referenceInput,
  payments, paymentMethods, denominations, onBillingModeChange, onSelectMethod,
  onAmountChange, onReferenceChange, onAddSplit,
}: PosFinalizePaymentSectionProps) {
  const selectedMethod = paymentMethods.find((m) => m.code === selectedCode) || paymentMethods[0];
  const paidTotal = payments.reduce((s, p) => s + p.amount, 0);
  const remaining = Math.max(0, grandTotal - paidTotal);
  const changeDue = Math.max(0, paidTotal - grandTotal);

  return (
    <div className="space-y-3">
      <OptionButtonGroup label="Billing & Delivery Mode" required value={billingMode} options={BILLING_MODE_OPTIONS} onChange={onBillingModeChange} />
      {billingMode === "PAY_NOW" && (
        <>
          <LabeledField label="Payment Method" required>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {paymentMethods.map((m) => (
                <Button key={m.code} type="button" variant={selectedCode === m.code ? "default" : "outline"} size="sm"
                  onClick={() => onSelectMethod(m.code)} className="justify-start text-xs">
                  <DynamicIcon name={m.icon} className="text-sm shrink-0" /><span className="truncate">{m.displayName}</span>
                </Button>
              ))}
            </div>
          </LabeledField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <LabeledField label={`Amount Tendered (${currencySymbol})`} required>
              <div className="flex items-center gap-1.5">
                <Input type="number" min={0} value={amountInput} onChange={(e) => onAmountChange(e.target.value)} className="h-8 font-mono text-xs" />
                <Button type="button" variant="outline" size="sm" onClick={onAddSplit}>Add Split</Button>
              </div>
            </LabeledField>
            {selectedMethod?.requiresReference && (
              <LabeledField label="Transaction ID / Reference #" required description="Required for card, bank, or mobile wallet payments.">
                <Input value={referenceInput} onChange={(e) => onReferenceChange(e.target.value)} placeholder="e.g. TXN-984512" className="h-8 font-mono text-xs" />
              </LabeledField>
            )}
          </div>
          {denominations.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {denominations.slice(0, 6).map((d) => (
                <Button key={d.id} type="button" variant="outline" size="sm" onClick={() => onAmountChange(String(d.value))} className="h-7 px-2.5 text-[11px] font-mono">
                  {d.displayLabel || d.label || `${currencySymbol} ${d.value}`}
                </Button>
              ))}
            </div>
          )}
          {payments.length > 0 && (
            <div className="space-y-1 text-xs border border-border rounded-md p-2.5 bg-muted/20">
              {payments.map((p) => (<div key={p.id} className="flex justify-between"><span>{p.displayName}{p.reference ? ` (${p.reference})` : ""}</span><span className="font-mono">{currencySymbol} {p.amount.toFixed(2)}</span></div>))}
              <div className="flex justify-between font-bold pt-1 border-t border-border/60 text-emerald-600 dark:text-emerald-400">
                <span>{remaining > 0 ? "Remaining" : "Change Due"}</span><span className="font-mono">{currencySymbol} {(remaining > 0 ? remaining : changeDue).toFixed(2)}</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
