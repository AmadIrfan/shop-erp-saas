"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { LabeledField } from "@/components/ui/labeled-field";
import { PhoneInput } from "@/components/ui/phone-input";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { PosCustomerRecord } from "../types";

export interface PosFinalizeCustomerSectionProps {
  customerSearch: string;
  searchResults: PosCustomerRecord[];
  isSearching: boolean;
  linkedCustomerId?: string;
  customerName: string;
  customerPhone: string;
  customerCnic: string;
  customerEmail: string;
  notes: string;
  isCustomerRequired: boolean;
  uniquenessRule?: string | null;
  onSearchChange: (q: string) => void;
  onSelectCustomer: (c: PosCustomerRecord) => void;
  onClearLinked: () => void;
  onFieldChange: (field: "customerName" | "customerPhone" | "customerCnic" | "customerEmail" | "notes", value: string) => void;
}

export function PosFinalizeCustomerSection({
  customerSearch, searchResults, isSearching, linkedCustomerId,
  customerName, customerPhone, customerCnic, customerEmail, notes,
  isCustomerRequired, uniquenessRule, onSearchChange, onSelectCustomer, onClearLinked, onFieldChange,
}: PosFinalizeCustomerSectionProps) {
  const cnicReq = uniquenessRule === "CNIC_REQUIRED";
  const phoneReq = uniquenessRule === "PHONE_REQUIRED";

  return (
    <div className="space-y-3">
      <LabeledField
        label="Find Existing Customer"
        optional
        description="Search by phone, National ID (CNIC), name, or email (1 customer can have many invoices)."
        labelAction={
          linkedCustomerId ? (
            <Button type="button" variant="ghost" size="sm" onClick={onClearLinked} className="h-5 px-1.5 text-[10px]">
              Unlink
            </Button>
          ) : undefined
        }
      >
        <AppSearchBar
          value={customerSearch}
          onChange={onSearchChange}
          isLoading={isSearching}
          placeholder="Type phone, CNIC, or name..."
        />
      </LabeledField>

      {linkedCustomerId && (
        <div className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-300">
            <GoogleIcon name="verified_user" className="text-sm" />
            Linked Existing Customer: {customerName}
          </span>
          <Badge variant="outline" className="text-[10px] font-mono">{customerPhone || customerCnic || "Matched"}</Badge>
        </div>
      )}

      {searchResults.length > 0 && (
        <div className="max-h-28 overflow-y-auto border border-border rounded-md divide-y divide-border/60 bg-muted/20">
          {searchResults.map((c) => (
            <Button key={c.id} type="button" variant="ghost" size="sm" onClick={() => onSelectCustomer(c)} className="w-full justify-between h-8 text-xs">
              <span className="truncate font-medium">{c.name}</span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {Number(c.currentBalance) > 0 ? `Due: ${Number(c.currentBalance).toFixed(2)} • ` : ""}
                {c.phone || c.cnic || c.email || ""}
              </span>
            </Button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <LabeledField label="Customer Name" required={isCustomerRequired} optional={!isCustomerRequired}>
          <Input value={customerName} onChange={(e) => onFieldChange("customerName", e.target.value)} placeholder="Full name" className="h-8 text-xs" />
        </LabeledField>
        <PhoneInput label="Phone Number" required={phoneReq} optional={!phoneReq} value={customerPhone} onChange={(v) => onFieldChange("customerPhone", v)} />
        <LabeledField label="National ID (CNIC)" required={cnicReq} optional={!cnicReq}>
          <Input value={customerCnic} onChange={(e) => onFieldChange("customerCnic", e.target.value)} placeholder="XXXXX-XXXXXXX-X" className="h-8 text-xs font-mono" />
        </LabeledField>
        <LabeledField label="Email Address" optional>
          <Input value={customerEmail} onChange={(e) => onFieldChange("customerEmail", e.target.value)} placeholder="name@example.com" className="h-8 text-xs" />
        </LabeledField>
      </div>

      <LabeledField label="Invoice Footer Text / Notes" optional>
        <Input value={notes} onChange={(e) => onFieldChange("notes", e.target.value)} placeholder="Terms, warranty note, or delivery instructions..." className="h-8 text-xs" />
      </LabeledField>
    </div>
  );
}
