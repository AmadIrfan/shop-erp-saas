"use client";

import React from "react";
import { Formik, Form } from "formik";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikSelect } from "@/components/ui/formik-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { createUnitAction } from "../actions/bulk-import-actions";
import { INITIAL_UNIT_FORM_VALUES } from "../constants";
import { createUnitValidationSchema } from "../validation/schema";
import type { UnitOfMeasureItem } from "../types";

export interface CreateUnitDialogProps {
  isOpen: boolean;
  defaultCategory?: string;
  units?: UnitOfMeasureItem[];
  onClose: () => void;
  onUnitCreated: (unit: UnitOfMeasureItem) => void;
}

export function CreateUnitDialog({
  isOpen,
  defaultCategory = "COUNT",
  units = [],
  onClose,
  onUnitCreated,
}: CreateUnitDialogProps) {
  const categoryOptions = React.useMemo(() => {
    const distinct = Array.from(new Set(units.map((u) => u.category).filter(Boolean)));
    if (!distinct.includes(defaultCategory)) distinct.unshift(defaultCategory);
    return distinct.map((cat) => ({ value: cat, label: cat }));
  }, [units, defaultCategory]);

  const initialValues = React.useMemo(
    () => ({
      ...INITIAL_UNIT_FORM_VALUES,
      category: defaultCategory,
      allowDecimal: defaultCategory === "WEIGHT" || defaultCategory === "LENGTH" || defaultCategory === "VOLUME",
    }),
    [defaultCategory]
  );

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm">
            <GoogleIcon name="straighten" className="text-primary text-base" />
            <span>Create New Unit of Measure</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Add a custom unit (e.g. Roll, Bundle, Gram, Millimeter) saved directly to PostgreSQL.
          </DialogDescription>
        </DialogHeader>

        <Formik
          initialValues={initialValues}
          enableReinitialize
          validationSchema={createUnitValidationSchema}
          onSubmit={async (values, { setSubmitting, resetForm }) => {
            const res = await apiClient.execute(
              () =>
                createUnitAction({
                  name: values.name.trim(),
                  code: values.code.trim().toUpperCase(),
                  symbol: values.symbol.trim() || values.code.trim().toLowerCase(),
                  category: values.category,
                  allowDecimal: values.allowDecimal,
                }),
              {
                loadingMessage: "Saving unit to database...",
                successMessage: `Unit "${values.name.trim()}" created!`,
                toastId: "create-unit-toast",
              }
            );
            setSubmitting(false);
            if (res.success && res.data) {
              onUnitCreated(res.data);
              resetForm();
              onClose();
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-3 py-1">
              <div className="grid grid-cols-2 gap-2.5">
                <FormikInput
                  name="name"
                  label="Unit Name *"
                  placeholder="e.g. Millimeter"
                  onChange={(e) => {
                    const val = e.target.value;
                    setFieldValue("name", val);
                    if (!values.code) {
                      setFieldValue("code", val.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6));
                    }
                    if (!values.symbol) {
                      setFieldValue("symbol", val.toLowerCase().slice(0, 4));
                    }
                  }}
                />
                <FormikInput
                  name="code"
                  label="Code *"
                  placeholder="e.g. MM"
                  onChange={(e) => setFieldValue("code", e.target.value.toUpperCase())}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <FormikInput name="symbol" label="Display Symbol *" placeholder="e.g. mm" />
                <FormikSelect
                  name="category"
                  label="Category *"
                  options={categoryOptions}
                  triggerClassName="h-9 text-xs"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={values.allowDecimal}
                  onChange={(e) => setFieldValue("allowDecimal", e.target.checked)}
                  className="rounded-sm border-border"
                />
                <span>Allow decimal quantities (e.g. 1.5 kg, 2.5 ft)</span>
              </label>

              <DialogFooter className="pt-2">
                <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  <GoogleIcon name="add" className="text-sm" />
                  <span>{isSubmitting ? "Saving..." : "Save Unit"}</span>
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
