"use client";

import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { addCustomerPendingBillAction } from "../actions";
import type { PendingBillFormValues } from "../types";

const pendingBillSchema = Yup.object({
  amount: Yup.number().typeError("Enter a valid amount").positive("Amount must be greater than 0").required("Amount is required"),
  referenceNumber: Yup.string().trim().max(60),
  notes: Yup.string().trim().max(240),
});

export interface CustomerPendingBillDialogProps {
  isOpen: boolean;
  customerId: string;
  customerName: string;
  currencySymbol: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function CustomerPendingBillDialog({
  isOpen,
  customerId,
  customerName,
  currencySymbol,
  onClose,
  onSaved,
}: CustomerPendingBillDialogProps) {
  const initialValues: PendingBillFormValues = { amount: "", referenceNumber: "", notes: "" };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-md rounded-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold flex items-center gap-2">
            <GoogleIcon name="receipt_long" className="text-base text-amber-600" />
            Add Previous Pending Bill — {customerName}
          </DialogTitle>
        </DialogHeader>
        <Formik
          initialValues={initialValues}
          validationSchema={pendingBillSchema}
          onSubmit={async (values) => {
            const res = await apiClient.execute(
              () =>
                addCustomerPendingBillAction({
                  customerId,
                  amount: Number(values.amount),
                  referenceNumber: values.referenceNumber || undefined,
                  notes: values.notes || undefined,
                }),
              {
                loadingMessage: "Adding pending bill...",
                successMessage: `Added ${currencySymbol} ${Number(values.amount).toFixed(2)} to pending balance`,
                toastId: "customer-pending-bill",
              }
            );
            if (res.success) {
              await onSaved();
              onClose();
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-3">
              <FormikInput name="amount" type="number" label={`Previous Bill Amount (${currencySymbol}) *`} placeholder="0.00" className="font-mono" />
              <FormikInput name="referenceNumber" label="Old Invoice / Bill # (Optional)" placeholder="e.g. INV-2025-084" className="font-mono" />
              <FormikInput name="notes" label="Notes / Details (Optional)" placeholder="Balance carried forward from previous register" />
              <DialogFooter className="gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  <GoogleIcon name="add_circle" className="text-sm" />
                  <span>{isSubmitting ? "Saving..." : "Add Pending Bill"}</span>
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
