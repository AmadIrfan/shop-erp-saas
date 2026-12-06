"use client";

import React from "react";
import { Formik, Form } from "formik";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import { INITIAL_TAX_RULE_FORM, TAX_MODE_OPTIONS } from "../constants/finance-config.constants";
import { taxRuleValidationSchema } from "../validation/finance-config.schema";
import type { TaxRuleFormValues, TaxRuleItem } from "../types/finance-config.types";

export interface SettingsTaxDialogProps {
  isOpen: boolean;
  editingTax: TaxRuleItem | null;
  onClose: () => void;
  onSubmit: (values: TaxRuleFormValues, id?: string) => Promise<void>;
}

export function SettingsTaxDialog({
  isOpen,
  editingTax,
  onClose,
  onSubmit,
}: SettingsTaxDialogProps) {
  const initialValues: TaxRuleFormValues = editingTax
    ? {
        name: editingTax.name,
        rate: editingTax.rate,
        isInclusive: editingTax.isInclusive,
        isDefault: editingTax.isDefault,
      }
    : INITIAL_TAX_RULE_FORM;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-md rounded-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold flex items-center gap-2">
            <GoogleIcon name="calculate" className="text-base text-primary" />
            {editingTax ? `Edit Tax Rule: ${editingTax.name}` : "Add Tax Rule"}
          </DialogTitle>
        </DialogHeader>
        <Formik
          initialValues={initialValues}
          validationSchema={taxRuleValidationSchema}
          enableReinitialize
          onSubmit={async (values) => { await onSubmit(values, editingTax?.id); }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-3">
              <FormikInput name="name" label="Tax Rule Name *" placeholder="e.g. Standard GST 17%" />
              <FormikInput name="rate" type="number" label="Rate (%) *" placeholder="0.00" className="font-mono" />
              <OptionButtonGroup
                label="Calculation Mode"
                value={values.isInclusive ? "INCLUSIVE" : "EXCLUSIVE"}
                options={TAX_MODE_OPTIONS}
                columns={2}
                onChange={(v) => setFieldValue("isInclusive", v === "INCLUSIVE")}
              />
              <div className="flex items-center justify-between p-2.5 rounded-md border border-border bg-muted/20">
                <div>
                  <p className="text-xs font-semibold">Default Store Tax</p>
                  <p className="text-[11px] text-muted-foreground">Applied automatically on new POS orders</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={values.isDefault ? "default" : "outline"}
                  onClick={() => setFieldValue("isDefault", !values.isDefault)}
                >
                  {values.isDefault ? "Default" : "Set Default"}
                </Button>
              </div>
              <DialogFooter className="gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  <GoogleIcon name="save" className="text-sm" />
                  <span>{isSubmitting ? "Saving..." : "Save Tax Rule"}</span>
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
