"use client";

import React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { CategoryDetailsData } from "../../types";

export interface CategoryDetailsMetricsProps {
  category: CategoryDetailsData;
  subcategoriesCount: number;
  productsCount: number;
}

export function CategoryDetailsMetrics({
  category,
  subcategoriesCount,
  productsCount,
}: CategoryDetailsMetricsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
      <div className="p-2 bg-card border border-border rounded-md shadow-2xs flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase">Subcategories</p>
          <p className="text-sm font-bold font-mono text-foreground">{subcategoriesCount}</p>
        </div>
        <GoogleIcon name="layers" className="text-primary text-base" />
      </div>

      <div className="p-2 bg-card border border-border rounded-md shadow-2xs flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase">Catalog Products</p>
          <p className="text-sm font-bold font-mono text-primary">{category.productCount || productsCount}</p>
        </div>
        <GoogleIcon name="inventory_2" className="text-primary text-base" />
      </div>

      <div className="p-2 bg-card border border-border rounded-md shadow-2xs flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase">Display Order</p>
          <p className="text-sm font-bold font-mono text-muted-foreground">#{category.displayOrder || 1}</p>
        </div>
        <GoogleIcon name="swap_vert" className="text-muted-foreground text-base" />
      </div>

      <div className="p-2 bg-card border border-border rounded-md shadow-2xs flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase">Tax &amp; Markup</p>
          <p className="text-xs font-bold font-mono text-foreground">
            {category.defaultTaxRate || "0"}% GST • +{category.defaultMarkupPercent || "20"}%
          </p>
        </div>
        <GoogleIcon name="percent" className="text-amber-500 text-base" />
      </div>

      <div className="p-2 bg-card border border-border rounded-md shadow-2xs flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase">Created Date</p>
          <p className="text-xs font-bold font-mono text-foreground">
            {category.createdAt ? new Date(category.createdAt).toLocaleDateString() : "—"}
          </p>
        </div>
        <GoogleIcon name="schedule" className="text-emerald-600 text-base" />
      </div>
    </div>
  );
}

