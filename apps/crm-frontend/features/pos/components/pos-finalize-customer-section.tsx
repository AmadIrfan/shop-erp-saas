"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LabeledField } from "@/components/ui/labeled-field";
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
        <div className="relative">
          <GoogleIcon name="search" className="text-muted-foreground text-sm absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={customerSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Type phone, CNIC, or name..."
            className="h-8 pl-8 text-xs"
          />
          {isSearching && <span className="text-[10px] text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2">Searching...</span>}
        </div>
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
              <span className="font-mono text-[11px] text-muted-foreground">{c.phone || c.cnic || c.email || ""}</span>
            </Button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <LabeledField label="Customer Name" required={isCustomerRequired} optional={!isCustomerRequired}>
          <Input value={customerName} onChange={(e) => onFieldChange("customerName", e.target.value)} placeholder="Full name" className="h-8 text-xs" />
        </LabeledField>
        <LabeledField label="Phone Number" required={phoneReq} optional={!phoneReq}>
          <Input value={customerPhone} onChange={(e) => onFieldChange("customerPhone", e.target.value)} placeholder="03XX-XXXXXXX" className="h-8 text-xs font-mono" />
        </LabeledField>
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
