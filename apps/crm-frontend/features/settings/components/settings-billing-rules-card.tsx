"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { LabeledField } from "@/components/ui/labeled-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import {
  updateStoreBillingRulesAction,
  type CustomerUniquenessRule,
  type InvoiceNumberFormat,
} from "../actions";
import type { StoreMetadataSummary } from "@/features/dashboard/types";

const INVOICE_FORMAT_OPTIONS = [
  { value: "SERIAL" as const, label: "Serial-Based", description: "1000000001, 1000000002...", icon: "pin" },
  { value: "DATE_BASED" as const, label: "Date-Based", description: "YYMMDD0001, YYMMDD0002...", icon: "calendar_today" },
];

const CUSTOMER_RULE_OPTIONS = [
  { value: "PHONE_OR_CNIC" as const, label: "Phone or CNIC Unique", description: "Optional on cash sales", icon: "badge" },
  { value: "CNIC_REQUIRED" as const, label: "CNIC Required & Unique", description: "National ID mandatory", icon: "fingerprint" },
  { value: "PHONE_REQUIRED" as const, label: "Phone Required & Unique", description: "Phone mandatory", icon: "call" },
];

const COUNTRY_CODE_OPTIONS = [
  { value: "PK", label: "Pakistan (+92)" },
  { value: "AE", label: "United Arab Emirates (+971)" },
  { value: "SA", label: "Saudi Arabia (+966)" },
  { value: "GB", label: "United Kingdom (+44)" },
  { value: "US", label: "United States (+1)" },
  { value: "CA", label: "Canada (+1)" },
  { value: "TR", label: "Turkey (+90)" },
];

export interface SettingsBillingRulesCardProps {
  store: StoreMetadataSummary | null;
}

export function SettingsBillingRulesCard({ store }: SettingsBillingRulesCardProps) {
  const [state, setState] = React.useState<{
    invoiceNumberFormat: InvoiceNumberFormat;
    customerUniquenessRule: CustomerUniquenessRule;
    defaultCountryCode: string;
    isSaving: boolean;
  }>({
    invoiceNumberFormat: (store?.invoiceNumberFormat as InvoiceNumberFormat) || "SERIAL",
    customerUniquenessRule: (store?.customerUniquenessRule as CustomerUniquenessRule) || "PHONE_OR_CNIC",
    defaultCountryCode: store?.defaultCountryCode || "PK",
    isSaving: false,
  });

  const handleSave = async () => {
    setState((p) => ({ ...p, isSaving: true }));
    await apiClient.execute(
      () => updateStoreBillingRulesAction({
        invoiceNumberFormat: state.invoiceNumberFormat,
        customerUniquenessRule: state.customerUniquenessRule,
        defaultCountryCode: state.defaultCountryCode,
      }),
      { loadingMessage: "Saving billing rules...", successMessage: "Invoice & customer rules updated" }
    );
    setState((p) => ({ ...p, isSaving: false }));
  };

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="receipt_long" className="text-primary text-base" />
          Invoice Numbering &amp; Customer Rules
        </span>
        <Button type="button" size="sm" disabled={state.isSaving} onClick={() => void handleSave()}>
          <GoogleIcon name="save" className="text-sm" />
          <span>{state.isSaving ? "Saving..." : "Save Rules"}</span>
        </Button>
      </div>

      <OptionButtonGroup
        label="10-Digit Invoice Number Sequence"
        required
        description="Applied automatically to all new POS drafts and finalized invoices."
        value={state.invoiceNumberFormat}
        options={INVOICE_FORMAT_OPTIONS}
        onChange={(v) => setState((p) => ({ ...p, invoiceNumberFormat: v }))}
      />

      <OptionButtonGroup
        label="Customer Lookup & Uniqueness Rule"
        required
        description="One customer can link to unlimited invoices without creating duplicate customer profiles."
        value={state.customerUniquenessRule}
        options={CUSTOMER_RULE_OPTIONS}
        columns={3}
        onChange={(v) => setState((p) => ({ ...p, customerUniquenessRule: v }))}
      />

      <LabeledField label="Default Country Code (Phone & WhatsApp)" description="Used to normalize local phone numbers (e.g. 03XX → +923XX) for WhatsApp and SMS.">
        <div className="max-w-sm">
          <CustomSelect
            value={state.defaultCountryCode}
            options={COUNTRY_CODE_OPTIONS}
            onChange={(v) => setState((p) => ({ ...p, defaultCountryCode: v }))}
          />
        </div>
      </LabeledField>
    </Card>
  );
}
