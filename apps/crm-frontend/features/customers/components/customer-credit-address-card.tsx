"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikTextarea } from "@/components/ui/formik-textarea";
import { LabeledField } from "@/components/ui/labeled-field";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PAYMENT_TERMS_OPTIONS } from "../constants";
import type { CustomerFormValues } from "../types";

export interface CustomerCreditAddressCardProps {
  mode: "CREDIT" | "ADDRESSES";
  isEditing: boolean;
  values: CustomerFormValues;
  setFieldValue: (field: string, value: unknown) => Promise<unknown> | void;
}

export function CustomerCreditAddressCard({ mode, isEditing, values, setFieldValue }: CustomerCreditAddressCardProps) {
  if (mode === "CREDIT") {
    return (
      <Card className="p-4 bg-card border-border rounded-md space-y-3">
        <div className="flex items-center gap-2 border-b border-border pb-2">
          <GoogleIcon name="account_balance" size={18} className="text-primary" />
          <div>
            <h3 className="text-xs font-bold text-foreground">Credit &amp; Payment Terms</h3>
            <p className="text-[11px] text-muted-foreground">Configure net payment terms, credit ceiling, and opening receivable.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <LabeledField label="Payment Terms">
            <CustomSelect
              value={values.paymentTerms}
              options={PAYMENT_TERMS_OPTIONS}
              searchable={false}
              triggerClassName="h-9 text-xs"
              onChange={(v) => void setFieldValue("paymentTerms", v)}
            />
          </LabeledField>
          {!isEditing && (
            <FormikInput name="openingBalance" type="number" label="Opening Pending Balance" placeholder="0.00" className="font-mono" />
          )}
        </div>

        <div className="p-3 rounded-md border border-border bg-muted/20 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-foreground">Account Credit &amp; Pay-Later</p>
              <p className="text-[11px] text-muted-foreground">Allow customer to carry unpaid invoice balances on POS</p>
            </div>
            <Button type="button" size="sm" variant={values.allowCredit ? "default" : "outline"} onClick={() => void setFieldValue("allowCredit", !values.allowCredit)}>
              {values.allowCredit ? "Credit Enabled" : "Enable Credit"}
            </Button>
          </div>
          {values.allowCredit && (
            <FormikInput name="creditLimit" type="number" label="Maximum Credit Limit" placeholder="0.00" className="font-mono" />
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-3">
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <GoogleIcon name="local_shipping" size={18} className="text-primary" />
        <div>
          <h3 className="text-xs font-bold text-foreground">Billing, Shipping &amp; Notes</h3>
          <p className="text-[11px] text-muted-foreground">Manage billing address, delivery destination, and internal preferences.</p>
        </div>
      </div>

      <LabeledField label="Billing / Primary Address" optional>
        <FormikTextarea name="address" placeholder="Street, area, city, postal code..." rows={2} />
      </LabeledField>

      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-border bg-muted/20">
        <span className="text-xs font-medium text-foreground">Shipping address is same as Billing address</span>
        <Button
          type="button"
          size="sm"
          variant={values.sameShippingAsBilling ? "default" : "outline"}
          onClick={() => {
            const next = !values.sameShippingAsBilling;
            void setFieldValue("sameShippingAsBilling", next);
            if (next) void setFieldValue("shippingAddress", values.address);
          }}
        >
          {values.sameShippingAsBilling ? "Same as Billing" : "Separate Shipping"}
        </Button>
      </div>

      {!values.sameShippingAsBilling && (
        <LabeledField label="Shipping / Delivery Address" optional>
          <FormikTextarea name="shippingAddress" placeholder="Warehouse, shop, or delivery site address..." rows={2} />
        </LabeledField>
      )}

      <LabeledField label="Customer Notes &amp; Special Instructions" optional>
        <FormikTextarea name="notes" placeholder="Internal notes, delivery instructions, or special terms..." rows={2} />
      </LabeledField>
    </Card>
  );
}
