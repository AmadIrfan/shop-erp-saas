"use client";

import React from "react";
import { Formik, Form } from "formik";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { IconPickerPopover } from "@/components/ui/icon-picker-popover";
import { GoogleIcon } from "@/components/ui/google-icon";
import { INITIAL_PAYMENT_METHOD_FORM } from "../constants/finance-config.constants";
import { paymentMethodValidationSchema } from "../validation/finance-config.schema";
import type { PaymentMethodConfigItem, PaymentMethodFormValues } from "../types/finance-config.types";

export interface SettingsPaymentDialogProps {
  isOpen: boolean;
  editingMethod: PaymentMethodConfigItem | null;
  onClose: () => void;
  onSubmit: (values: PaymentMethodFormValues, id?: string) => Promise<void>;
}

export function SettingsPaymentDialog({
  isOpen,
  editingMethod,
  onClose,
  onSubmit,
}: SettingsPaymentDialogProps) {
  const initialValues: PaymentMethodFormValues = editingMethod
    ? {
        code: editingMethod.code,
        displayName: editingMethod.displayName,
        icon: editingMethod.icon || "payments",
        isEnabled: editingMethod.isEnabled,
        allowsChange: editingMethod.allowsChange,
        requiresReference: editingMethod.requiresReference,
        requiresCustomerReference: editingMethod.requiresCustomerReference,
        surchargePercentage: editingMethod.surchargePercentage || "0",
        minTransactionAmount: editingMethod.minTransactionAmount || "0",
        displayOrder: editingMethod.displayOrder,
      }
    : INITIAL_PAYMENT_METHOD_FORM;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-lg rounded-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold flex items-center gap-2">
            <GoogleIcon name="payments" className="text-base text-primary" />
            {editingMethod ? `Edit Tender: ${editingMethod.displayName}` : "Add Payment Method"}
          </DialogTitle>
        </DialogHeader>
        <Formik
          initialValues={initialValues}
          validationSchema={paymentMethodValidationSchema}
          enableReinitialize
          onSubmit={async (values) => { await onSubmit(values, editingMethod?.id); }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormikInput name="displayName" label="Display Name *" placeholder="e.g. Raast QR" />
                <FormikInput name="code" label="System Code *" placeholder="e.g. RAAST" className="font-mono" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-foreground block">Tender Icon</span>
                  <IconPickerPopover value={values.icon} onChange={(v) => setFieldValue("icon", v)} />
                </div>
                <FormikInput name="surchargePercentage" type="number" label="Surcharge %" className="font-mono" />
                <FormikInput name="displayOrder" type="number" label="Display Order" className="font-mono" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Button type="button" size="sm" variant={values.requiresReference ? "default" : "outline"} onClick={() => setFieldValue("requiresReference", !values.requiresReference)}>
                  {values.requiresReference ? "Requires Transaction ID: ON" : "Requires Transaction ID: OFF"}
                </Button>
                <Button type="button" size="sm" variant={values.allowsChange ? "default" : "outline"} onClick={() => setFieldValue("allowsChange", !values.allowsChange)}>
                  {values.allowsChange ? "Allows Cash Change: ON" : "Allows Cash Change: OFF"}
                </Button>
              </div>
              <DialogFooter className="gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  <GoogleIcon name="save" className="text-sm" />
                  <span>{isSubmitting ? "Saving..." : "Save Tender"}</span>
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
