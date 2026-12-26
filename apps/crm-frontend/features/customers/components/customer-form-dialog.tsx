"use client";

import React from "react";
import { Formik, Form } from "formik";
import { FullScreenDialog } from "@/components/ui/full-screen-dialog";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { INITIAL_CUSTOMER_FORM } from "../constants";
import { customerValidationSchema } from "../validation/schema";
import { saveCustomerProfileAction } from "../actions";
import { CustomerIdentityCard } from "./customer-identity-card";
import { CustomerContactCard } from "./customer-contact-card";
import { CustomerCreditAddressCard } from "./customer-credit-address-card";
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
        taxNumber: editingCustomer.taxNumber || "",
        customerType: (editingCustomer.customerType as CustomerFormValues["customerType"]) || "INDIVIDUAL",
        tradeSpecialty: editingCustomer.tradeSpecialty || "",
        paymentTerms: (editingCustomer.paymentTerms as CustomerFormValues["paymentTerms"]) || "DUE_ON_RECEIPT",
        email: editingCustomer.email || "",
        secondaryEmails: editingCustomer.secondaryEmails || [],
        address: editingCustomer.address || "",
        sameShippingAsBilling: !editingCustomer.shippingAddress || editingCustomer.shippingAddress === editingCustomer.address,
        shippingAddress: editingCustomer.shippingAddress || "",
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
      shippingAddress: values.sameShippingAsBilling ? values.address : values.shippingAddress,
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
            onClose={onClose}
            title={editingCustomer ? `Edit Customer: ${editingCustomer.name}` : "Create Customer Profile"}
            description="Customer identity, contact channels, credit terms, and delivery addresses."
            icon={editingCustomer ? "edit" : "person_add"}
            footer={
              <div className="flex items-center justify-end gap-2 w-full">
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="button" size="sm" disabled={isSubmitting} onClick={() => void submitForm()}>
                  <GoogleIcon name="save" className="text-sm" />
                  <span>{isSubmitting ? "Saving..." : editingCustomer ? "Save Changes" : "Create Customer"}</span>
                </Button>
              </div>
            }
          >
            <Form className="w-full max-w-6xl mx-auto space-y-3">
              {dup && (
                <div className="text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-md px-3 py-2">
                  Possible duplicate: <strong>{dup.name}</strong> already uses this phone or CNIC.
                </div>
              )}

              <CustomerIdentityCard values={values} setFieldValue={setFieldValue} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
                <CustomerContactCard values={values} setFieldValue={setFieldValue} />
                <div className="space-y-3">
                  <CustomerCreditAddressCard mode="CREDIT" isEditing={Boolean(editingCustomer)} values={values} setFieldValue={setFieldValue} />
                  <CustomerCreditAddressCard mode="ADDRESSES" isEditing={Boolean(editingCustomer)} values={values} setFieldValue={setFieldValue} />
                </div>
              </div>
            </Form>
          </FullScreenDialog>
        );
      }}
    </Formik>
  );
}
