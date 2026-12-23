"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { CUSTOMER_FILTER_GROUPS } from "../constants";
import type { CustomersPageState } from "../types";

export interface CustomerFilterPanelProps {
  filters: CustomersPageState["filters"];
  onToggleFilter: (key: keyof CustomersPageState["filters"], value: string) => void;
}

export function CustomerFilterPanel({ filters, onToggleFilter }: CustomerFilterPanelProps) {
  return (
    <div className="space-y-3 w-full">
      {CUSTOMER_FILTER_GROUPS.map((grp) => {
        const key = grp.key as keyof CustomersPageState["filters"];
        const currentVal = filters[key];
        return (
          <div key={grp.key} className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {grp.label}
            </p>
            <div className={`grid gap-1.5 ${grp.options.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
              {grp.options.map((opt) => {
                const isSelected = currentVal === opt.value;
                return (
                  <Button
                    key={opt.value}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "outline"}
                    onClick={() => onToggleFilter(key, isSelected ? "" : opt.value)}
                    className="h-7 px-2 text-[11px] justify-start truncate"
                  >
                    <span className="truncate">{opt.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
