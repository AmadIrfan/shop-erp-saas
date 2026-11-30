"use client";

import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikSelect } from "@/components/ui/formik-select";
import { apiClient } from "@/lib/api-client";
import { saveUnitRecordAction, type UnitRecord } from "../actions";

const UNIT_CATEGORIES = [
  { value: "COUNT", label: "Count / Packaging (pcs, box, pack)" },
  { value: "WEIGHT", label: "Weight (kg, g, ton)" },
  { value: "LENGTH", label: "Length (ft, m, cm, mm, in)" },
  { value: "VOLUME", label: "Volume (L, ml, gal)" },
  { value: "AREA", label: "Area (sqft, sqm)" },
];

const unitSchema = Yup.object({
  name: Yup.string().trim().required("Unit name is required"),
  code: Yup.string().trim().required("Unit code is required"),
  symbol: Yup.string().trim().required("Symbol is required"),
  category: Yup.string().required("Category is required"),
});

export interface UnitFormDialogProps {
  isOpen: boolean;
  editing: UnitRecord | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function UnitFormDialog({ isOpen, editing, onClose, onSaved }: UnitFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? `Edit Unit: ${editing.name}` : "Add New Stock Unit"}</DialogTitle>
        </DialogHeader>
        <Formik
          enableReinitialize
          validationSchema={unitSchema}
          initialValues={{
            name: editing?.name || "",
            code: editing?.code || "",
            symbol: editing?.symbol || "",
            category: editing?.category || "COUNT",
            allowDecimal: Boolean(editing?.allowDecimal),
            conversionFactor: editing?.conversionFactor || "1.0000",
          }}
          onSubmit={async (values, { setSubmitting }) => {
            const res = await apiClient.execute(
              () => saveUnitRecordAction({ id: editing?.id, ...values }),
              { loadingMessage: "Saving unit...", successMessage: "Stock unit saved" }
            );
            setSubmitting(false);
            if (res.success) {
              onClose();
              await onSaved();
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-3">
              <FormikInput name="name" label="Unit Name *" placeholder="e.g. Kilogram, Box, Roll" />
              <div className="grid grid-cols-2 gap-2.5 items-end">
                <FormikInput name="code" label="Code *" placeholder="e.g. KG, BOX" />
                <FormikInput name="symbol" label="Symbol *" placeholder="e.g. kg, box" />
              </div>
              <FormikSelect name="category" label="Category *" options={UNIT_CATEGORIES} triggerClassName="h-9 text-xs" />
              <FormikInput name="conversionFactor" label="Conversion Factor" placeholder="1.0000" />
              <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={values.allowDecimal}
                  onChange={(e) => setFieldValue("allowDecimal", e.target.checked)}
                  className="h-4 w-4 rounded-sm accent-primary"
                />
                <span>Allow decimal / fractional quantities</span>
              </label>
              <DialogFooter>
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save Unit"}</Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
