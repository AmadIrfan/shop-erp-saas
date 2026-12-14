"use client";

import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { collectOrderPaymentAction } from "@/features/pos/actions";

const METHOD_OPTIONS = [
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card / POS" },
  { value: "RAAST", label: "Raast / Bank Transfer" },
];

const installmentSchema = Yup.object({
  amount: Yup.number().typeError("Enter a valid amount").positive("Must be > 0").required("Amount is required"),
  paymentMethodCode: Yup.string().required("Select payment method"),
  reference: Yup.string().trim().max(80),
});

export interface CollectInstallmentDialogProps {
  isOpen: boolean;
  orderId: string;
  orderNumber: string;
  balanceDue: number;
  currencySymbol: string;
  onClose: () => void;
  onCollected: () => void;
}

export function CollectInstallmentDialog({
  isOpen,
  orderId,
  orderNumber,
  balanceDue,
  currencySymbol,
  onClose,
  onCollected,
}: CollectInstallmentDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-md rounded-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold flex items-center gap-2">
            <GoogleIcon name="payments" className="text-base text-emerald-600" />
            Collect Payment — Invoice #{orderNumber}
          </DialogTitle>
        </DialogHeader>
        <Formik
          initialValues={{ amount: balanceDue.toFixed(2), paymentMethodCode: "CASH", reference: "" }}
          validationSchema={installmentSchema}
          enableReinitialize
          onSubmit={async (values) => {
            const res = await apiClient.execute(
              () =>
                collectOrderPaymentAction(orderId, [
                  { paymentMethodCode: values.paymentMethodCode, amount: Number(values.amount), reference: values.reference || undefined },
                ]),
              {
                loadingMessage: "Recording installment...",
                successMessage: `Collected ${currencySymbol} ${Number(values.amount).toFixed(2)}`,
                toastId: "collect-installment",
              }
            );
            if (res.success) {
              onCollected();
              onClose();
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-3">
              <div className="text-xs bg-muted/40 border border-border rounded-md p-2.5 flex items-center justify-between">
                <span>Remaining Balance Due</span>
                <strong className="font-mono text-amber-600">{currencySymbol} {balanceDue.toFixed(2)}</strong>
              </div>
              <FormikInput name="amount" type="number" label={`Payment Amount (${currencySymbol}) *`} className="font-mono" />
              <CustomSelect label="Payment Method *" value={values.paymentMethodCode} options={METHOD_OPTIONS} onChange={(v) => setFieldValue("paymentMethodCode", v)} />
              <FormikInput name="reference" label="Transaction / Receipt ID (Optional)" placeholder="Raast / Bank / Card ref" className="font-mono" />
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
