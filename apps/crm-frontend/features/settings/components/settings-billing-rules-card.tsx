"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

export interface SettingsBillingRulesCardProps {
  store: StoreMetadataSummary | null;
}

export function SettingsBillingRulesCard({ store }: SettingsBillingRulesCardProps) {
  const [state, setState] = React.useState<{
    invoiceNumberFormat: InvoiceNumberFormat;
    customerUniquenessRule: CustomerUniquenessRule;
    isSaving: boolean;
  }>({
    invoiceNumberFormat: (store?.invoiceNumberFormat as InvoiceNumberFormat) || "SERIAL",
    customerUniquenessRule: (store?.customerUniquenessRule as CustomerUniquenessRule) || "PHONE_OR_CNIC",
    isSaving: false,
  });

  const handleSave = async () => {
    setState((p) => ({ ...p, isSaving: true }));
    await apiClient.execute(
      () => updateStoreBillingRulesAction({
        invoiceNumberFormat: state.invoiceNumberFormat,
        customerUniquenessRule: state.customerUniquenessRule,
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
    </Card>
  );
}
