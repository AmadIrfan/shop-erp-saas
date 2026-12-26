"use client";

import React, { useMemo } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { recordCustomerPaymentAction } from "../actions";
import type { CustomerPaymentFormValues } from "../types";
import type { PosOrderRecord, PosPaymentMethod } from "@/features/pos/types";

const paymentSchema = Yup.object({
  amount: Yup.number().typeError("Enter a valid amount").positive("Amount must be greater than 0").required("Amount is required"),
  paymentMethod: Yup.string().required("Select payment method"),
  reference: Yup.string().trim().max(80),
  notes: Yup.string().trim().max(240),
});

export interface CustomerPaymentDialogProps {
  isOpen: boolean;
  customerId: string;
  customerName: string;
  currentBalance: number;
  currencySymbol: string;
  unpaidInvoices: PosOrderRecord[];
  paymentMethods: PosPaymentMethod[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function CustomerPaymentDialog({
  isOpen,
  customerId,
  customerName,
  currentBalance,
  currencySymbol,
  unpaidInvoices,
  paymentMethods,
  onClose,
  onSaved,
}: CustomerPaymentDialogProps) {
  const methodOptions = useMemo(
    () =>
      (paymentMethods.length > 0
        ? paymentMethods
        : [{ id: "cash", code: "CASH", displayName: "Cash", icon: "payments", allowsChange: true, requiresReference: false }]
      ).map((m) => ({ value: m.code, label: m.displayName })),
    [paymentMethods]
  );

  const invoiceOptions = useMemo(
    () => [
      { value: "", label: "Auto-Allocate Oldest Invoices First (FIFO)" },
      ...unpaidInvoices.map((o) => {
        const due = Number(o.balanceDue ?? o.total);
        return {
          value: o.id,
          label: `Invoice #${o.orderNumber} (Due: ${currencySymbol} ${due.toFixed(2)})`,
        };
      }),
    ],
    [unpaidInvoices, currencySymbol]
  );

  const initialValues: CustomerPaymentFormValues = {
    amount: currentBalance > 0 ? currentBalance.toFixed(2) : "",
    paymentMethod: methodOptions[0]?.value || "CASH",
    reference: "",
    orderId: "",
    notes: "",
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-md rounded-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold flex items-center gap-2">
            <GoogleIcon name="payments" className="text-base text-emerald-600" />
            Collect Payment — {customerName}
          </DialogTitle>
        </DialogHeader>
        <Formik
          initialValues={initialValues}
          validationSchema={paymentSchema}
          enableReinitialize
          onSubmit={async (values) => {
            const res = await apiClient.execute(
              () =>
                recordCustomerPaymentAction({
                  customerId,
                  amount: Number(values.amount),
                  paymentMethod: values.paymentMethod,
                  reference: values.reference || undefined,
                  orderId: values.orderId || undefined,
                  notes: values.notes || undefined,
                }),
              {
                loadingMessage: "Recording payment...",
                successMessage: `Collected ${currencySymbol} ${Number(values.amount).toFixed(2)}`,
                toastId: "customer-payment-collect",
              }
            );
            if (res.success) {
              await onSaved();
              onClose();
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-3">
              <div className="text-xs bg-muted/40 border border-border rounded-md p-2.5 flex items-center justify-between">
                <span>Current Pending Balance</span>
                <strong className="font-mono text-amber-600">{currencySymbol} {currentBalance.toFixed(2)}</strong>
              </div>
              {unpaidInvoices.length > 0 && (
                <CustomSelect
                  label="Apply To"
                  value={values.orderId}
                  options={invoiceOptions}
                  onChange={(val) => {
                    setFieldValue("orderId", val);
                    const inv = unpaidInvoices.find((o) => o.id === val);
                    if (inv) setFieldValue("amount", Number(inv.total).toFixed(2));
                  }}
                />
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormikInput name="amount" type="number" label={`Amount (${currencySymbol}) *`} className="font-mono" />
                <CustomSelect label="Payment Method *" value={values.paymentMethod} options={methodOptions} onChange={(v) => setFieldValue("paymentMethod", v)} />
              </div>
              <FormikInput name="reference" label="Channel Transaction / Receipt ID (Optional)" placeholder="e.g. Raast / Bank Ref" className="font-mono" />
              <FormikInput name="notes" label="Notes (Optional)" placeholder="Partial payment / counter receipt" />
              <DialogFooter className="gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  <GoogleIcon name="check" className="text-sm" />
                  <span>{isSubmitting ? "Recording..." : "Record Payment"}</span>
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
