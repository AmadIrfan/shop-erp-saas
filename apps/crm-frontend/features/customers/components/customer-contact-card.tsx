"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { PhoneInput } from "@/components/ui/phone-input";
import { GoogleIcon } from "@/components/ui/google-icon";
import { CustomerMultiInputList } from "./customer-multi-input-list";
import type { CustomerFormValues } from "../types";

export interface CustomerContactCardProps {
  values: CustomerFormValues;
  setFieldValue: (field: string, value: unknown) => Promise<unknown> | void;
}

export function CustomerContactCard({ values, setFieldValue }: CustomerContactCardProps) {
  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-3">
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <GoogleIcon name="contact_phone" size={18} className="text-primary" />
        <div>
          <h3 className="text-xs font-bold text-foreground">Contact &amp; Messaging Channels</h3>
          <p className="text-[11px] text-muted-foreground">Primary phone, WhatsApp receipt channel, and alternate contacts.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <PhoneInput
          label="Primary Phone"
          value={values.phone}
          onChange={(v) => {
            void setFieldValue("phone", v);
            if (values.sameWhatsappAsPhone) void setFieldValue("whatsappNumber", v);
          }}
        />
        <FormikInput name="email" label="Primary Email" placeholder="customer@example.com" />
      </div>

      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-border bg-muted/20">
        <div>
          <span className="text-xs font-semibold text-foreground">WhatsApp matches Primary Phone</span>
          <p className="text-[11px] text-muted-foreground">Automatically sync WhatsApp number for invoice &amp; statement PDFs.</p>
        </div>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        <CustomerMultiInputList label="Additional Phones" placeholder="Alternate phone..." items={values.secondaryPhones} onChange={(next) => void setFieldValue("secondaryPhones", next)} />
        <CustomerMultiInputList label="Additional Emails" placeholder="alternate@example.com" items={values.secondaryEmails} onChange={(next) => void setFieldValue("secondaryEmails", next)} />
      </div>
    </Card>
  );
}
