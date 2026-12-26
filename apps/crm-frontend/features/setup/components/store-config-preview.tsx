"use client";

import * as React from "react";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import type { SetupFormValues } from "../types";
import type { Country, IndustryTemplate, PaymentMethod } from "@/types/contracts";

export interface StoreConfigPreviewProps {
  values: SetupFormValues;
  dbCountries: Country[];
  dbIndustryTemplates: IndustryTemplate[];
  dbPaymentMethods: PaymentMethod[];
}

export function StoreConfigPreview({
  values,
  dbCountries,
  dbIndustryTemplates,
  dbPaymentMethods,
}: StoreConfigPreviewProps) {
  const selectedCountry = dbCountries.find((c) => c.isoCode === values.countryCode);
  const selectedIndustry = dbIndustryTemplates.find((i) => i.code === values.industryType);

  const currSym = values.currencySymbol || "Rs";
  const isPrefix = values.symbolPlacement === "PREFIX";
  const decimals = values.decimalPlaces ?? 2;
  const samplePrice = (2450).toFixed(decimals);
  const formattedSample = isPrefix ? `${currSym} ${samplePrice}` : `${samplePrice} ${currSym}`;

  return (
    <div className="space-y-3 animate-in fade-in-50 duration-300">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <GoogleIcon name="preview" className="text-primary text-base" />
          <span>Live Store Config Preview</span>
        </div>
        <Badge variant="outline" className="text-[10px] rounded-sm text-primary border-primary/30">
          Live Sync
        </Badge>
      </div>

      {/* Main Preview Container Card */}
      <div className="rounded-md border border-border bg-card p-4 space-y-3.5 shadow-xs">
        {/* Brand Header */}
        <div className="flex items-start justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-md bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <DynamicIcon name={values.appIcon || selectedIndustry?.icon || "storefront"} className="text-xl" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="font-bold text-sm text-foreground leading-tight">
                  {values.appName || "Shop POS"}
                </h4>
                {values.storeName && values.storeName !== values.appName && (
                  <span className="text-[10px] text-muted-foreground truncate">
                    ({values.storeName})
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Branch: <span className="font-mono font-medium text-foreground">{values.branchCode || "MAIN-01"}</span>
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="text-[10px] rounded-sm shrink-0">
            {selectedIndustry?.name || "Retail"}
          </Badge>
        </div>

        {/* Currency & Region Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-md bg-muted/40 border border-border/60">
            <span className="text-[10px] text-muted-foreground block mb-0.5">Operating Region</span>
            <span className="font-medium text-foreground truncate block">
              {selectedCountry ? `${selectedCountry.name} (${selectedCountry.phoneCode})` : "Pakistan (+92)"}
            </span>
          </div>
          <div className="p-2.5 rounded-md bg-muted/40 border border-border/60">
            <span className="text-[10px] text-muted-foreground block mb-0.5">Billing Currency</span>
            <span className="font-mono font-bold text-primary block">
              {values.currencyCode || "PKR"} ({values.currencySymbol || "Rs"})
            </span>
          </div>
        </div>

        {/* Sample POS Price Display */}
        <div className="p-2.5 rounded-md bg-primary/5 border border-primary/20 flex items-center justify-between text-xs">
          <span className="text-muted-foreground text-[11px]">Retail Shelf Price:</span>
          <span className="font-mono font-bold text-primary text-sm">{formattedSample}</span>
        </div>

        {/* Contact Info Overview */}
        <div className="space-y-1.5 text-xs border-t border-border/60 pt-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
            Contact & Location
          </span>
          <div className="flex items-center gap-2 text-muted-foreground text-[11px]">
            <GoogleIcon name="call" className="text-sm shrink-0" />
            <span className="truncate">{values.phone || "No phone added yet"}</span>
          </div>
          {values.email && (
            <div className="flex items-center gap-2 text-muted-foreground text-[11px]">
              <GoogleIcon name="mail" className="text-sm shrink-0" />
              <span className="truncate">{values.email}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-muted-foreground text-[11px]">
            <GoogleIcon name="location_on" className="text-sm shrink-0" />
            <span className="truncate">{values.address || "No physical address specified"}</span>
          </div>
        </div>

        {/* Terminal & Cashier Card */}
        <div className="space-y-1.5 text-xs border-t border-border/60 pt-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
            Terminal, Locations & Hotkeys
          </span>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Master Cashier:</span>
            <span className="font-medium text-foreground">{values.ownerName || "Owner Account"}</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Product Locations:</span>
            <span className="font-medium text-foreground">
              {values.stockLocations?.length || 1} Rooms / Shelves
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Quick Checkout Key:</span>
            <span className="font-mono text-primary font-bold">
              {values.keyboardShortcuts?.find((s) => s.actionCode === "SAVE_AND_PRINT")?.keyCombination || "Ctrl+S"}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Backup Schedule:</span>
            <span className="font-medium text-foreground">
              {values.backupFrequency} ({values.backupFrequency === "DAILY" ? values.backupTime : "Automatic"})
            </span>
          </div>
        </div>

        {/* Enabled Payment Tenders */}
        {values.enabledPaymentMethodCodes && values.enabledPaymentMethodCodes.length > 0 && (
          <div className="space-y-1 border-t border-border/60 pt-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Active Payment Tenders ({values.enabledPaymentMethodCodes.length})
            </span>
            <div className="flex flex-wrap gap-1">
              {values.enabledPaymentMethodCodes.map((code) => {
                const method = dbPaymentMethods.find((pm) => pm.code === code);
                return (
                  <Badge key={code} variant="secondary" className="text-[9px] rounded-sm py-0.5 px-1.5">
                    {method?.displayName || code}
                  </Badge>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

