"use client";

import React from "react";
import { Formik, Form } from "formik";
import { FullScreenDialog } from "@/components/ui/full-screen-dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikTextarea } from "@/components/ui/formik-textarea";
import { LabeledField } from "@/components/ui/labeled-field";
import { PhoneInput } from "@/components/ui/phone-input";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { uploadLocalMediaDataUrl } from "@/lib/media-upload";
import { INITIAL_CUSTOMER_FORM } from "../constants";
import { customerValidationSchema } from "../validation/schema";
import { saveCustomerProfileAction } from "../actions";
import { CustomerMultiInputList } from "./customer-multi-input-list";
import type { CustomerDirectoryItem, CustomerFormValues } from "../types";

export interface CustomerFormDialogProps {
  isOpen: boolean;
  editingCustomer: CustomerDirectoryItem | null;
  existingCustomers?: CustomerDirectoryItem[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function CustomerFormDialog({ isOpen, editingCustomer, existingCustomers = [], onClose, onSaved }: CustomerFormDialogProps) {
  const fileRef = React.useRef<HTMLInputElement | null>(null);

  const initialValues: CustomerFormValues = editingCustomer
    ? {
        name: editingCustomer.name,
        imageUrl: editingCustomer.imageUrl || "",
        phone: editingCustomer.phone || "",
        secondaryPhones: editingCustomer.secondaryPhones || [],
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
    const res = await apiClient.execute(
      () => saveCustomerProfileAction({ id: editingCustomer?.id, ...values }),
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
      {({ values, setFieldValue, isSubmitting, submitForm }) => (
        <FullScreenDialog
          isOpen={isOpen}
          onClose={onClose}
          title={editingCustomer ? `Edit Customer: ${editingCustomer.name}` : "Create Customer Profile"}
          description="Full customer profile with optional photo, multiple contact numbers, WhatsApp, emails, address, and linked POS invoices."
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
          <Form className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 rounded-md border border-border bg-muted/20">
                <Avatar className="h-14 w-14 rounded-full border border-border shrink-0">
                  {values.imageUrl ? <AvatarImage src={values.imageUrl} alt={values.name || "Customer"} /> : null}
                  <AvatarFallback className="text-sm font-bold">{(values.name || "CU").slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <FormikInput name="imageUrl" label="Profile Image URL" placeholder="https://... or upload local image" />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = async () => {
                        if (typeof reader.result === "string") {
                          const savedUrl = await uploadLocalMediaDataUrl(reader.result, "customers");
                          if (savedUrl) void setFieldValue("imageUrl", savedUrl);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                      <GoogleIcon name="upload" className="text-sm" /><span>Upload Photo</span>
                    </Button>
                    {values.imageUrl && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => void setFieldValue("imageUrl", "")}>Remove</Button>
                    )}
                  </div>
                </div>
              </div>

              <FormikInput name="name" label="Customer Name" required placeholder="Full legal or business name" />
              <PhoneInput label="Primary Phone" value={values.phone} onChange={(v) => void setFieldValue("phone", v)} />
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground">WhatsApp Number</span>
                  {values.phone && values.whatsappNumber !== values.phone && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => void setFieldValue("whatsappNumber", values.phone)} className="h-auto p-0 text-[11px] text-primary">
                      Same as Primary Phone
                    </Button>
                  )}
                </div>
                <PhoneInput value={values.whatsappNumber} onChange={(v) => void setFieldValue("whatsappNumber", v)} />
              </div>
              <CustomerMultiInputList
                label="Additional Contact Numbers"
                placeholder="Alternate phone..."
                items={values.secondaryPhones}
                onChange={(next) => void setFieldValue("secondaryPhones", next)}
              />
              <div className="p-3 rounded-md border border-border bg-muted/20 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Account Credit &amp; Billing</p>
                    <p className="text-[11px] text-muted-foreground">Allow pay-later / account balance invoices on POS</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={values.allowCredit ? "default" : "outline"}
                    onClick={() => void setFieldValue("allowCredit", !values.allowCredit)}
                  >
                    {values.allowCredit ? "Credit Enabled" : "Enable Credit"}
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {values.allowCredit && (
                    <FormikInput name="creditLimit" type="number" label="Credit Limit" placeholder="0.00" className="font-mono" />
                  )}
                  {!editingCustomer && (
                    <FormikInput name="openingBalance" type="number" label="Opening Pending Balance" placeholder="0.00" className="font-mono" />
                  )}
                </div>
              </div>
              {(() => {
                const p = values.phone.trim();
                const c = values.cnic.trim();
                const dup = existingCustomers.find((x) => x.id !== editingCustomer?.id && ((p && x.phone === p) || (c && x.cnic === c)));
                if (!dup) return null;
                return (
                  <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-md px-2.5 py-1.5">
                    Possible duplicate: <strong>{dup.name}</strong> already uses this phone or CNIC.
                  </p>
                );
              })()}
            </div>

            <div className="space-y-4">
              <FormikInput name="cnic" label="National ID (CNIC)" placeholder="XXXXX-XXXXXXX-X" className="font-mono" />
              <FormikInput name="email" label="Primary Email" placeholder="customer@example.com" />
              <CustomerMultiInputList
                label="Additional Email Addresses"
                placeholder="alternate@example.com"
                items={values.secondaryEmails}
                onChange={(next) => void setFieldValue("secondaryEmails", next)}
              />
              <LabeledField label="Physical / Delivery Address" optional>
                <FormikTextarea name="address" placeholder="Street, area, city, landmarks..." rows={3} />
              </LabeledField>
              <LabeledField label="Customer Notes & Preferences" optional>
                <FormikTextarea name="notes" placeholder="Internal notes, delivery instructions, or special terms..." rows={3} />
              </LabeledField>
            </div>
          </Form>
        </FullScreenDialog>
      )}
    </Formik>
  );
}
