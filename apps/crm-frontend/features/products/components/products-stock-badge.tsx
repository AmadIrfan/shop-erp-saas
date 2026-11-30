"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import type { ProductLocationStockItem } from "../types";

export interface ProductsStockBadgeProps {
  stockQuantity: number;
  minStockThreshold: number;
  unitSymbol?: string;
  locations?: ProductLocationStockItem[];
}

export function ProductsStockBadge({
  stockQuantity,
  minStockThreshold,
  unitSymbol = "pcs",
  locations = [],
}: ProductsStockBadgeProps) {
  let variant: "destructive" | "warning" | "success" = "success";
  let label = "In Stock";

  if (stockQuantity <= 0) {
    variant = "destructive";
    label = "Out of Stock";
  } else if (stockQuantity <= minStockThreshold) {
    variant = "warning";
    label = "Low Stock";
  }

  return (
    <div className="flex flex-col gap-1 items-start">
      <div className="flex items-center gap-1.5">
        <Badge variant={variant} className="font-mono text-xs">
          {stockQuantity} {unitSymbol}
        </Badge>
        <span className="text-[11px] text-muted-foreground">{label}</span>
      </div>

      {locations.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-0.5">
          {locations.map((loc) => (
            <span
              key={loc.id}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-muted/60 text-[10px] text-muted-foreground border border-border/50"
              title={`${loc.locationName}: ${loc.quantity} ${unitSymbol}`}
            >
              <span className="font-medium text-foreground">{loc.locationName.split(" ")[0]}:</span>
              <span>{loc.quantity}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

