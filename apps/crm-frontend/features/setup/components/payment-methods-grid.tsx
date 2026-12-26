"use client";

import * as React from "react";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PaymentMethod } from "@/types/contracts";

export interface PaymentMethodsGridProps {
  dbPaymentMethods: PaymentMethod[];
  selectedCodes: string[];
  onChange: (codes: string[]) => void;
}

export function PaymentMethodsGrid({
  dbPaymentMethods,
  selectedCodes,
  onChange,
}: PaymentMethodsGridProps) {
  const toggleMethod = (code: string) => {
    if (selectedCodes.includes(code)) {
      if (selectedCodes.length <= 1) return; // Enforce at least 1 payment tender
      onChange(selectedCodes.filter((c) => c !== code));
    } else {
      onChange([...selectedCodes, code]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <div className="flex items-center gap-2">
          <GoogleIcon name="payments" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Active Payment Tenders (From PostgreSQL) *
          </h3>
        </div>
        <Badge variant="secondary" className="text-[10px] font-mono rounded-sm">
          {selectedCodes.length} Active / {dbPaymentMethods.length} Available
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {dbPaymentMethods.map((pm) => {
          const isEnabled = selectedCodes.includes(pm.code);
          return (
            <Button
              key={pm.code}
              type="button"
              variant={isEnabled ? "secondary" : "outline"}
              onClick={() => toggleMethod(pm.code)}
              className={`h-auto p-2.5 rounded-md border text-left flex items-center justify-between gap-2.5 transition-all select-none relative ${
                isEnabled
                  ? "bg-primary/10 border-primary ring-1 ring-primary shadow-xs"
                  : "bg-card border-border hover:bg-accent/40 opacity-70"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`h-7 w-7 rounded-sm flex items-center justify-center shrink-0 ${
                    isEnabled ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  <DynamicIcon name={pm.icon || "payments"} className="text-base" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-foreground truncate">{pm.displayName}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">{pm.code}</div>
                </div>
              </div>

              <div className={`shrink-0 ${isEnabled ? "text-primary" : "text-muted-foreground/40"}`}>
                <GoogleIcon name={isEnabled ? "check_circle" : "radio_button_unchecked"} className="text-base" />
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
}

