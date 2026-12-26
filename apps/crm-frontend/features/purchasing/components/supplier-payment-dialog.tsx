"use client";

import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { FormikInput } from "@/components/ui/formik-field";
import { LabeledField } from "@/components/ui/labeled-field";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { PosPaymentMethod } from "@/features/pos/types";
import type { PurchaseOrderRecord, SupplierRecord } from "../types";

const paymentSchema = Yup.object({
  amount: Yup.number().typeError("Enter a valid amount").positive("Amount must be greater than zero").required("Amount is required"),
  paymentMethod: Yup.string().required("Select payment method"),
  purchaseOrderId: Yup.string().optional(),
  notes: Yup.string().optional(),
});

export interface SupplierPaymentDialogProps {
  supplier: SupplierRecord | null;
  currencySymbol: string;
  paymentMethods: PosPaymentMethod[];
  unpaidOrders?: PurchaseOrderRecord[];
  onClose: () => void;
  onSubmit: (payload: { amount: number; paymentMethod: string; notes?: string; purchaseOrderId?: string }) => Promise<void>;
}

export function SupplierPaymentDialog({
  supplier,
  currencySymbol,
  paymentMethods,
  unpaidOrders = [],
  onClose,
  onSubmit,
}: SupplierPaymentDialogProps) {
  const defaultMethod = paymentMethods.find((m) => m.code === "CASH")?.code || paymentMethods[0]?.code || "CASH";
  const methodOptions = paymentMethods.map((m) => ({ value: m.code, label: m.displayName }));
  const poOptions = [
    { value: "", label: "Auto-Allocate (Oldest Unpaid POs)" },
    ...unpaidOrders
      .filter((o) => o.status !== "CANCELLED" && Number(o.balanceDue) > 0)
      .map((o) => ({ value: o.id, label: `${o.poNumber} (Due: ${currencySymbol} ${Number(o.balanceDue).toFixed(2)})` })),
  ];

  return (
    <Dialog open={Boolean(supplier)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Pay {supplier?.name}</DialogTitle>
        </DialogHeader>
        <Formik
          initialValues={{
            amount: supplier?.currentPayable || "0",
            paymentMethod: defaultMethod,
            purchaseOrderId: "",
            notes: "",
          }}
          validationSchema={paymentSchema}
          enableReinitialize
          onSubmit={async (vals) => {
            await onSubmit({
              amount: Number(vals.amount),
              paymentMethod: vals.paymentMethod,
              purchaseOrderId: vals.purchaseOrderId || undefined,
              notes: vals.notes || undefined,
            });
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-2.5">
              <FormikInput name="amount" label={`Amount (${currencySymbol})`} type="number" required />
              <LabeledField label="Payment Method" required>
                <CustomSelect
                  value={values.paymentMethod}
                  options={methodOptions}
                  searchable={false}
                  onChange={(v) => void setFieldValue("paymentMethod", v)}
                />
              </LabeledField>
              {unpaidOrders.length > 0 && (
                <LabeledField label="Apply to Purchase Order" optional>
                  <CustomSelect
                    value={values.purchaseOrderId}
                    options={poOptions}
                    searchable={false}
                    onChange={(v) => void setFieldValue("purchaseOrderId", v)}
                  />
                </LabeledField>
              )}
              <FormikInput name="notes" label="Notes / Reference" placeholder="Receipt #, cheque #, etc." />
              <DialogFooter>
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Record Payment"}
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
