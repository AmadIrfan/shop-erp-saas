"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { showToast } from "@/lib/toast";
import { Input } from "@/components/ui/input";
import { verifyUserPinAction } from "@/features/auth/actions";
import { PosFinalizeTradespersonField } from "./pos-finalize-tradesperson-field";
import { searchPosCustomersAction, upsertPosCustomerAction } from "../actions/customer-actions";
import { PosFinalizePaymentSection } from "./pos-finalize-payment-section";
import { PosFinalizeCustomerSection } from "./pos-finalize-customer-section";
import type { PosCustomerRecord, PosDenomination, PosPaymentEntry, PosPaymentMethod } from "../types";

export interface PosFinalizeDialogProps {
  isOpen: boolean;
  currencySymbol: string;
  grandTotal: number;
  taxTotal: number;
  orderNumber?: string;
  customerUniquenessRule?: string | null;
  paymentMethods: PosPaymentMethod[];
  denominations: PosDenomination[];
  initialCustomer: PosCustomerRecord | null;
  initialNotes: string;
  hasBelowCostItem?: boolean;
  onClose: () => void;
  onConfirm: (
    status: "COMPLETED" | "PENDING_PAYMENT",
    payload: { payments: PosPaymentEntry[]; customerId?: string; tradespersonId?: string; customer: PosCustomerRecord | null; notes: string; autoPrint: boolean }
  ) => Promise<void>;
}

export function PosFinalizeDialog({
  isOpen, currencySymbol, grandTotal, taxTotal, orderNumber, customerUniquenessRule,
  paymentMethods, denominations, initialCustomer, initialNotes, hasBelowCostItem, onClose, onConfirm,
}: PosFinalizeDialogProps) {
  const [state, setState] = React.useState<{
    step: 1 | 2; billingMode: "PAY_NOW" | "PAY_ON_DELIVERY"; selectedCode: string; amountInput: string;
    referenceInput: string; payments: PosPaymentEntry[]; customerSearch: string; searchResults: PosCustomerRecord[];
    isSearching: boolean; customerId?: string; tradespersonId?: string;
    customerName: string; customerPhone: string;
    customerCnic: string; customerEmail: string; notes: string; managerPin: string; isSubmitting: boolean;
  }>({
    step: 1, billingMode: "PAY_NOW", selectedCode: paymentMethods[0]?.code || "CASH", amountInput: grandTotal.toFixed(2),
    referenceInput: "", payments: [], customerSearch: "", searchResults: [], isSearching: false,
    customerId: initialCustomer?.id, tradespersonId: undefined,
    customerName: initialCustomer?.name || "", customerPhone: initialCustomer?.phone || "",
    customerCnic: initialCustomer?.cnic || "", customerEmail: initialCustomer?.email || "", notes: initialNotes, managerPin: "", isSubmitting: false,
  });

  React.useEffect(() => {
    if (!isOpen) return;
    setState((p) => ({
      ...p, step: 1, billingMode: "PAY_NOW", selectedCode: paymentMethods[0]?.code || "CASH",
      amountInput: grandTotal.toFixed(2), referenceInput: "", payments: [], customerSearch: "", searchResults: [],
      isSearching: false, customerId: initialCustomer?.id, tradespersonId: undefined,
      customerName: initialCustomer?.name || "", customerPhone: initialCustomer?.phone || "",
      customerCnic: initialCustomer?.cnic || "", customerEmail: initialCustomer?.email || "", notes: initialNotes, isSubmitting: false,
    }));
  }, [isOpen, grandTotal, paymentMethods, initialCustomer, initialNotes]);

  React.useEffect(() => {
    if (!isOpen || state.step !== 2) return;
    const q = state.customerSearch.trim();
    if (!q) { setState((p) => ({ ...p, searchResults: [], isSearching: false })); return; }
    setState((p) => ({ ...p, isSearching: true }));
    const timer = setTimeout(async () => {
      const res = await searchPosCustomersAction(q);
      setState((p) => ({ ...p, isSearching: false, searchResults: res.success && res.data ? res.data : [] }));
    }, 350);
    return () => clearTimeout(timer);
  }, [isOpen, state.step, state.customerSearch]);

  const selectedMethod = paymentMethods.find((m) => m.code === state.selectedCode) || paymentMethods[0];
  const paidTotal = state.payments.reduce((s, p) => s + p.amount, 0);
  const remaining = Math.max(0, grandTotal - paidTotal);

  const handleNextStep = () => {
    if (state.billingMode === "PAY_NOW") {
      if (selectedMethod?.requiresReference && state.payments.length === 0 && !state.referenceInput.trim()) {
        showToast.error(`Transaction ID is required for ${selectedMethod.displayName}.`);
        return;
      }
      const totalCheck = state.payments.length > 0 ? paidTotal : Number(state.amountInput) || 0;
      if (totalCheck <= 0) {
        showToast.error("Enter a payment amount or switch to Pay on Delivery.");
        return;
      }
      if (totalCheck + 0.01 < grandTotal) {
        showToast.info(`Partial payment: ${currencySymbol} ${totalCheck.toFixed(2)} upfront, ${currencySymbol} ${(grandTotal - totalCheck).toFixed(2)} remaining on customer account.`);
      }
    }
    setState((p) => ({ ...p, step: 2 }));
  };

  const handleSubmit = async (autoPrint: boolean) => {
    if (hasBelowCostItem) {
      if (!state.managerPin.trim()) { showToast.error("Owner/Manager PIN is required for below-cost items."); return; }
      const pinRes = await verifyUserPinAction("manager-override", state.managerPin.trim());
      if (!pinRes.success) { showToast.error(pinRes.error || "Invalid Owner/Manager PIN."); return; }
    }
    const isPayLater = state.billingMode === "PAY_ON_DELIVERY";
    const finalPayments = isPayLater ? [] : state.payments.length > 0 ? state.payments : selectedMethod
      ? [{ id: `${selectedMethod.code}-${Date.now()}`, paymentMethodCode: selectedMethod.code, displayName: selectedMethod.displayName, amount: Number(state.amountInput) || grandTotal, reference: selectedMethod.requiresReference ? state.referenceInput.trim() : undefined }]
      : [];
    const totalTendered = finalPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const isPartial = !isPayLater && totalTendered > 0 && totalTendered + 0.01 < grandTotal;
    const usesCredit = finalPayments.some((p) => p.paymentMethodCode === "STORE_CREDIT");
    const hasCustomerInput = Boolean(state.customerName.trim() || state.customerPhone.trim() || state.customerCnic.trim() || state.customerEmail.trim());
    const mustSaveCustomer = isPartial || usesCredit || hasCustomerInput || customerUniquenessRule === "CNIC_REQUIRED" || customerUniquenessRule === "PHONE_REQUIRED";
    let resolvedCustomer: PosCustomerRecord | null = null;
    if (mustSaveCustomer) {
      if (!state.customerName.trim()) { showToast.error("Customer Name is required when leaving a remaining balance."); return; }
      setState((p) => ({ ...p, isSubmitting: true }));
      const custRes = await upsertPosCustomerAction({ id: state.customerId, name: state.customerName, phone: state.customerPhone || undefined, cnic: state.customerCnic || undefined, email: state.customerEmail || undefined });
      if (!custRes.success || !custRes.data) { showToast.error(!custRes.success ? custRes.error : "Failed to save customer"); setState((p) => ({ ...p, isSubmitting: false })); return; }
      resolvedCustomer = custRes.data;
    }
    setState((p) => ({ ...p, isSubmitting: true }));
    await onConfirm(isPayLater || isPartial ? "PENDING_PAYMENT" : "COMPLETED", { payments: finalPayments, customerId: resolvedCustomer?.id || state.customerId, tradespersonId: state.tradespersonId, customer: resolvedCustomer, notes: state.notes, autoPrint });
    setState((p) => ({ ...p, isSubmitting: false }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-2 pr-6">
            <span className="flex items-center gap-2"><GoogleIcon name="receipt_long" className="text-primary text-lg" />Finalize Invoice • Step {state.step} of 2</span>
            {orderNumber && <Badge variant="secondary" className="font-mono text-xs">{orderNumber}</Badge>}
          </DialogTitle>
          <DialogDescription>Grand Total: <strong className="font-mono text-foreground">{currencySymbol} {grandTotal.toFixed(2)}</strong> (Tax: {currencySymbol} {taxTotal.toFixed(2)})</DialogDescription>
        </DialogHeader>
        {state.step === 1 ? (
          <PosFinalizePaymentSection
            currencySymbol={currencySymbol} grandTotal={grandTotal} billingMode={state.billingMode} selectedCode={state.selectedCode}
            amountInput={state.amountInput} referenceInput={state.referenceInput} payments={state.payments}
            paymentMethods={paymentMethods} denominations={denominations}
            onBillingModeChange={(m) => setState((p) => ({ ...p, billingMode: m }))}
            onSelectMethod={(c) => setState((p) => ({ ...p, selectedCode: c, referenceInput: "" }))}
            onAmountChange={(v) => setState((p) => ({ ...p, amountInput: v }))}
            onReferenceChange={(v) => setState((p) => ({ ...p, referenceInput: v }))}
            onAddSplit={() => {
              if (!selectedMethod || (Number(state.amountInput) || 0) <= 0) return;
              if (selectedMethod.requiresReference && !state.referenceInput.trim()) { showToast.error("Enter Transaction ID first."); return; }
              const amt = Number(state.amountInput) || remaining;
              setState((p) => ({
                ...p, payments: [...p.payments, { id: `${selectedMethod.code}-${Date.now()}`, paymentMethodCode: selectedMethod.code, displayName: selectedMethod.displayName, amount: amt, reference: selectedMethod.requiresReference ? p.referenceInput.trim() : undefined }],
                amountInput: Math.max(0, grandTotal - (paidTotal + amt)).toFixed(2), referenceInput: "",
              }));
            }}
          />
        ) : (
          <div className="space-y-2.5">
            {hasBelowCostItem && (
              <div className="p-2.5 rounded-md border border-destructive/40 bg-destructive/10 space-y-1.5">
                <p className="text-xs font-semibold text-destructive">Below-cost price override detected — enter Owner/Manager PIN to authorize:</p>
                <Input type="password" inputMode="numeric" value={state.managerPin} onChange={(e) => setState((p) => ({ ...p, managerPin: e.target.value.replace(/\D/g, "").slice(0, 6) }))} placeholder="Enter Owner/Manager PIN" className="h-8 text-xs font-mono" />
              </div>
            )}
            <PosFinalizeCustomerSection
            customerSearch={state.customerSearch} searchResults={state.searchResults} isSearching={state.isSearching} linkedCustomerId={state.customerId}
            customerName={state.customerName} customerPhone={state.customerPhone} customerCnic={state.customerCnic} customerEmail={state.customerEmail} notes={state.notes}
            isCustomerRequired={
              (state.billingMode === "PAY_NOW" && (state.payments.length > 0 ? paidTotal : Number(state.amountInput) || 0) + 0.01 < grandTotal) ||
              state.payments.some((p) => p.paymentMethodCode === "STORE_CREDIT") ||
              state.selectedCode === "STORE_CREDIT" ||
              customerUniquenessRule === "CNIC_REQUIRED" ||
              customerUniquenessRule === "PHONE_REQUIRED"
            }
            uniquenessRule={customerUniquenessRule} onSearchChange={(q) => setState((p) => ({ ...p, customerSearch: q }))}
            onSelectCustomer={(c) => setState((p) => ({ ...p, customerId: c.id, customerName: c.name, customerPhone: c.phone || "", customerCnic: c.cnic || "", customerEmail: c.email || "", searchResults: [], customerSearch: "" }))}
            onClearLinked={() => setState((p) => ({ ...p, customerId: undefined, tradespersonId: undefined }))} onFieldChange={(field, val) => setState((p) => ({ ...p, [field]: val }))}
          />
            <PosFinalizeTradespersonField
              customerId={state.customerId}
              value={state.tradespersonId}
              onChange={(tpId) => setState((p) => ({ ...p, tradespersonId: tpId }))}
            />
          </div>
        )}
        <DialogFooter className="gap-2">
          {state.step === 1 ? (
            <><Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button><Button type="button" size="sm" onClick={handleNextStep}><span>Next: Customer &amp; Print</span><GoogleIcon name="arrow_forward" className="text-sm" /></Button></>
          ) : (
            <><Button type="button" variant="outline" size="sm" disabled={state.isSubmitting} onClick={() => setState((p) => ({ ...p, step: 1 }))}><GoogleIcon name="arrow_back" className="text-sm" /><span>Back</span></Button><Button type="button" variant="outline" size="sm" disabled={state.isSubmitting} onClick={() => void handleSubmit(false)}><GoogleIcon name="save" className="text-sm" /><span>Save Only</span></Button><Button type="button" size="sm" disabled={state.isSubmitting} onClick={() => void handleSubmit(true)}><GoogleIcon name="print" className="text-sm" /><span>Save &amp; Print</span></Button></>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
