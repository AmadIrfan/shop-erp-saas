"use client";

import React from "react";
import { Formik, Form } from "formik";
import { FullScreenDialog } from "@/components/ui/full-screen-dialog";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikTextarea } from "@/components/ui/formik-textarea";
import { LabeledField } from "@/components/ui/labeled-field";
import { PhoneInput } from "@/components/ui/phone-input";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { INITIAL_CUSTOMER_FORM } from "../constants";
import { customerValidationSchema } from "../validation/schema";
import { saveCustomerProfileAction } from "../actions";
import { CustomerMultiInputList } from "./customer-multi-input-list";
import { CustomerIdentityCard } from "./customer-identity-card";
import type { CustomerDirectoryItem, CustomerFormValues } from "../types";

export interface CustomerFormDialogProps {
  isOpen: boolean;
  editingCustomer: CustomerDirectoryItem | null;
  existingCustomers?: CustomerDirectoryItem[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function CustomerFormDialog({ isOpen, editingCustomer, existingCustomers = [], onClose, onSaved }: CustomerFormDialogProps) {
  const initialValues: CustomerFormValues = editingCustomer
    ? {
        name: editingCustomer.name,
        imageUrl: editingCustomer.imageUrl || "",
        phone: editingCustomer.phone || "",
        secondaryPhones: editingCustomer.secondaryPhones || [],
        sameWhatsappAsPhone: !editingCustomer.whatsappNumber || editingCustomer.whatsappNumber === editingCustomer.phone,
        whatsappNumber: editingCustomer.whatsappNumber || "",
        cnic: editingCustomer.cnic || "",
        email: editingCustomer.email || "",
        secondaryEmails: editingCustomer.secondaryEmails || [],
        address: editingCustomer.address || "",
        tier: (editingCustomer.tier as CustomerFormValues["tier"]) || "Regular",
        allowCredit: Boolean(editingCustomer.allowCredit),
        creditLimit: editingCustomer.creditLimit || "0",
        openingBalance: "0",
        notes: editingCustomer.notes || "",
      }
    : INITIAL_CUSTOMER_FORM;

  const handleSubmit = async (values: CustomerFormValues) => {
    const payload: CustomerFormValues = {
      ...values,
      whatsappNumber: values.sameWhatsappAsPhone ? values.phone : values.whatsappNumber,
    };
    const res = await apiClient.execute(
      () => saveCustomerProfileAction({ id: editingCustomer?.id, ...payload }),
      {
        loadingMessage: editingCustomer ? "Updating customer..." : "Creating customer...",
        successMessage: editingCustomer ? "Customer updated" : "Customer created",
      }
    );
    if (res.success) {
      await onSaved();
      onClose();
    }
  };

  return (
    <Formik initialValues={initialValues} validationSchema={customerValidationSchema} enableReinitialize onSubmit={handleSubmit}>
      {({ values, setFieldValue, isSubmitting, submitForm }) => {
        const p = values.phone.trim();
        const c = values.cnic.trim();
        const dup = existingCustomers.find((x) => x.id !== editingCustomer?.id && ((p && x.phone === p) || (c && x.cnic === c)));

        return (
          <FullScreenDialog
            isOpen={isOpen}
            className="max-w-7xl mx-auto"
            onClose={onClose}
            title={editingCustomer ? `Edit Customer: ${editingCustomer.name}` : "Create Customer Profile"}
            description="Customer identity, contact channels, delivery details, and credit limits."
            icon={editingCustomer ? "edit" : "person_add"}
            footer={
              <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="button" size="sm" disabled={isSubmitting} onClick={() => void submitForm()}>
                  <GoogleIcon name="save" className="text-sm" />
                  <span>{isSubmitting ? "Saving..." : editingCustomer ? "Save Changes" : "Create Customer"}</span>
                </Button>
              </div>
            }
          >
            <Form className="w-full space-y-3">
              {dup && (
                <div className="text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-md px-3 py-2">
                  Possible duplicate: <strong>{dup.name}</strong> already uses this phone or CNIC.
                </div>
              )}

              <CustomerIdentityCard values={values} setFieldValue={setFieldValue} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Card className="p-3.5 bg-card border-border rounded-md space-y-3">
                  <PhoneInput
                    label="Primary Phone"
                    value={values.phone}
                    onChange={(v) => {
                      void setFieldValue("phone", v);
                      if (values.sameWhatsappAsPhone) void setFieldValue("whatsappNumber", v);
                    }}
                  />
                  <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border border-border bg-muted/20">
                    <span className="text-xs font-medium text-foreground">WhatsApp is same as Primary Phone</span>
                    <Button
                      type="button"
                      size="sm"
                      variant={values.sameWhatsappAsPhone ? "default" : "outline"}
                      onClick={() => {
                        const next = !values.sameWhatsappAsPhone;
                        void setFieldValue("sameWhatsappAsPhone", next);
                        if (next) void setFieldValue("whatsappNumber", values.phone);
                      }}
                    >
                      {values.sameWhatsappAsPhone ? "Same Number" : "Different"}
                    </Button>
                  </div>
                  {!values.sameWhatsappAsPhone && (
                    <PhoneInput label="WhatsApp Number" value={values.whatsappNumber} onChange={(v) => void setFieldValue("whatsappNumber", v)} />
                  )}
                  <FormikInput name="email" label="Primary Email" placeholder="customer@example.com" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <CustomerMultiInputList label="Extra Phones" placeholder="Alternate phone..." items={values.secondaryPhones} onChange={(next) => void setFieldValue("secondaryPhones", next)} />
                    <CustomerMultiInputList label="Extra Emails" placeholder="alternate@example.com" items={values.secondaryEmails} onChange={(next) => void setFieldValue("secondaryEmails", next)} />
                  </div>
                </Card>

                <Card className="p-3.5 bg-card border-border rounded-md space-y-3">
                  <LabeledField label="Physical / Delivery Address" optional>
                    <FormikTextarea name="address" placeholder="Street, area, city, landmarks..." rows={2} />
                  </LabeledField>
                  <LabeledField label="Customer Notes & Preferences" optional>
                    <FormikTextarea name="notes" placeholder="Internal notes, delivery instructions, or special terms..." rows={2} />
                  </LabeledField>
                  <div className="p-2.5 rounded-md border border-border bg-muted/20 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Account Credit &amp; Billing</p>
                        <p className="text-[11px] text-muted-foreground">Allow pay-later invoices on POS</p>
                      </div>
                      <Button type="button" size="sm" variant={values.allowCredit ? "default" : "outline"} onClick={() => void setFieldValue("allowCredit", !values.allowCredit)}>
                        {values.allowCredit ? "Credit Enabled" : "Enable Credit"}
                      </Button>
                    </div>
                    <div className={`grid grid-cols-1 gap-2.5 ${values.allowCredit && !editingCustomer ? "sm:grid-cols-2" : ""}`}>
                      {values.allowCredit && <FormikInput name="creditLimit" type="number" label="Credit Limit" placeholder="0.00" className="font-mono" />}
                      {!editingCustomer && <FormikInput name="openingBalance" type="number" label="Opening Pending Balance" placeholder="0.00" className="font-mono" />}
                    </div>
                  </div>
                </Card>
              </div>
            </Form>
          </FullScreenDialog>
        );
      }}
    </Formik>
  );
}
