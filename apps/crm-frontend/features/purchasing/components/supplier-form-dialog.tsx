"use client";

import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { SupplierFormValues, SupplierRecord } from "../types";

const supplierSchema = Yup.object({
  name: Yup.string().trim().required("Supplier name is required"),
  company: Yup.string().trim().optional(),
  phone: Yup.string().trim().optional(),
  email: Yup.string().trim().email("Invalid email").optional(),
  taxNumber: Yup.string().trim().optional(),
  address: Yup.string().trim().optional(),
  notes: Yup.string().trim().optional(),
});

export interface SupplierFormDialogProps {
  isOpen: boolean;
  editing: SupplierRecord | null;
  onClose: () => void;
  onSave: (values: SupplierFormValues) => Promise<void>;
}

export function SupplierFormDialog({ isOpen, editing, onClose, onSave }: SupplierFormDialogProps) {
  const initialValues: SupplierFormValues = {
    name: editing?.name || "",
    company: editing?.company || "",
    phone: editing?.phone || "",
    email: editing?.email || "",
    taxNumber: editing?.taxNumber || "",
    address: editing?.address || "",
    notes: editing?.notes || "",
  };

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Supplier" : "Add Supplier"}</DialogTitle>
        </DialogHeader>
        <Formik initialValues={initialValues} validationSchema={supplierSchema} enableReinitialize onSubmit={onSave}>
          {({ isSubmitting }) => (
            <Form className="space-y-2.5">
              <FormikInput name="name" label="Supplier Name" required placeholder="e.g. Ali Timber Wholesale" />
              <div className="grid grid-cols-2 gap-2">
                <FormikInput name="company" label="Company" placeholder="Optional company" />
                <FormikInput name="phone" label="Phone" placeholder="03XX-XXXXXXX" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FormikInput name="email" label="Email" placeholder="vendor@example.com" />
                <FormikInput name="taxNumber" label="Tax / NTN #" placeholder="Optional" />
              </div>
              <FormikInput name="address" label="Address" placeholder="Warehouse or office address" />
              <FormikInput name="notes" label="Notes" placeholder="Payment terms, lead time, etc." />
              <DialogFooter>
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Supplier"}
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
