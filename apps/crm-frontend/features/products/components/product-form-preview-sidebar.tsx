"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { LiveBarcodeQrCard } from "./live-barcode-qr-card";
import type { CategoryItem, ProductFormValues, UnitOfMeasureItem } from "../types";

export interface ProductFormPreviewSidebarProps {
  values: ProductFormValues;
  categories: CategoryItem[];
  units: UnitOfMeasureItem[];
}

export function ProductFormPreviewSidebar({
  values,
  categories,
  units,
}: ProductFormPreviewSidebarProps) {
  const [previewState, setPreviewState] = React.useState<{ activeImageId: string | null }>({
    activeImageId: null,
  });

  const images = values.images || [];
  const activeImage =
    images.find((i) => i.id === previewState.activeImageId) ||
    images.find((i) => i.isPrimary) ||
    images[0];

  const primaryCategory = categories.find((c) => c.id === (values.primaryCategoryId || values.categoryId));
  const primaryUnit = units.find((u) => u.id === values.primaryUnitId);
  const looseUnit = units.find((u) => u.id === values.secondaryUnitId);

  const retail = Number(values.price) || 0;
  const cost = Number(values.costPrice) || 0;
  const profit = retail > 0 && cost > 0 ? retail - cost : 0;
  const marginPct = retail > 0 && cost > 0 ? (profit / retail) * 100 : null;

  const allocatedStock = values.locationStocks.reduce((acc, ls) => acc + (Number(ls.quantity) || 0), 0);
  const displayTotalStock = Math.max(allocatedStock, Number(values.totalAvailableStock) || 0);
  const factor = Number(values.packConversionFactor) || 0;
  const looseRate = Number(values.loosePrice) || (factor > 0 && retail > 0 ? retail / factor : 0);

  const marginBadgeClass =
    marginPct === null
      ? "bg-muted text-muted-foreground border-border"
      : marginPct < 15
        ? "bg-destructive/10 text-destructive border-destructive/30"
        : marginPct < 30
          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
          : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";

  return (
    <div className="space-y-3 lg:sticky lg:top-2">
      {/* 1. Live Product & Media Preview Card */}
      <Card className="p-3.5 bg-card border-border rounded-md space-y-3">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Live Product Preview
          </span>
          <Badge variant="outline" className="font-mono text-[10px]">
            {values.sku || "AUTO-SKU"}
          </Badge>
        </div>

        {/* Prominent Product Image Stage or Dummy Placeholder */}
        <div className="w-full h-36 rounded-md border border-border bg-muted/30 flex flex-col items-center justify-center overflow-hidden relative">
          {activeImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={activeImage.url}
              alt={values.name || "Product Preview"}
              className="h-full w-full object-contain bg-background/50"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground/70 p-4 text-center">
              <div className="h-11 w-11 rounded-md border border-dashed border-border bg-muted/40 flex items-center justify-center">
                <GoogleIcon name="image" className="text-2xl text-muted-foreground/60" />
              </div>
              <span className="text-[11px] font-medium">No Product Image</span>
              <span className="text-[10px] text-muted-foreground/60">Dummy placeholder shown</span>
            </div>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {images.map((img) => (
              <Button
                key={img.id}
                type="button"
                variant={activeImage?.id === img.id ? "outline" : "ghost"}
                size="icon"
                onClick={() => setPreviewState({ activeImageId: img.id })}
                className="overflow-hidden shrink-0"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="h-full w-full object-cover" />
              </Button>
            ))}
          </div>
        )}

        <div className="min-w-0 space-y-1">
          <p className="text-sm font-bold text-foreground truncate">
            {values.name.trim() || "Untitled Product"}
          </p>
          <p className="text-[11px] text-muted-foreground truncate">
            {values.brand.trim() || "Generic / Unbranded"}
            {values.barcode ? ` • ${values.barcode}` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            {primaryCategory && (
              <Badge variant="secondary" className="text-[10px] gap-1">
                <DynamicIcon name={primaryCategory.icon || "category"} className="text-[11px]" />
                <span>{primaryCategory.name}</span>
              </Badge>
            )}
            {images.length > 0 && (
              <Badge variant="outline" className="text-[10px]">
                {images.length} photo{images.length === 1 ? "" : "s"}
              </Badge>
            )}
          </div>
        </div>
      </Card>

      {/* 2. Live Barcode & QR Code */}
      <LiveBarcodeQrCard
        name={values.name}
        sku={values.sku}
        barcode={values.barcode}
        price={values.price}
        unitSymbol={primaryUnit?.symbol || "pcs"}
      />

      {/* 3. Profit, Margin & Shopify Unit Pricing Health */}
      <Card className="p-3.5 bg-card border-border rounded-md space-y-2.5">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Pricing &amp; Margin Health
          </span>
          <Badge variant="outline" className={`text-[10px] font-mono ${marginBadgeClass}`}>
            {marginPct !== null ? `${marginPct.toFixed(1)}% Margin` : "Enter Cost & Price"}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 rounded-md bg-muted/30 border border-border/60">
            <p className="text-[10px] text-muted-foreground">Selling Price</p>
            <p className="font-mono font-bold text-foreground mt-0.5">
              Rs {retail.toFixed(2)} / {primaryUnit?.symbol || "pcs"}
            </p>
          </div>
          <div className="p-2 rounded-md bg-muted/30 border border-border/60">
            <p className="text-[10px] text-muted-foreground">Gross Profit</p>
            <p className={`font-mono font-bold mt-0.5 ${profit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}>
              {cost > 0 ? `Rs ${profit.toFixed(2)}` : "—"}
            </p>
          </div>
        </div>

        {values.allowLooseSale && factor > 0 && looseRate > 0 && (
          <div className="p-2 rounded-md bg-primary/5 border border-primary/20 text-[11px] flex items-center justify-between">
            <span className="text-muted-foreground">Unit Rate:</span>
            <span className="font-mono font-semibold text-primary">
              Rs {looseRate.toFixed(2)} / 1 {looseUnit?.symbol || "unit"}
            </span>
          </div>
        )}
      </Card>

      {/* 4. Multi-Store Stock Summary */}
      <Card className="p-3.5 bg-card border-border rounded-md space-y-2">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Store Stock Summary</span>
          <Badge variant="secondary" className="font-mono text-[10px]">{displayTotalStock} {primaryUnit?.symbol || "pcs"}</Badge>
        </div>
        <div className="space-y-1 text-xs">
          {values.locationStocks.length === 0 ? (
            <p className="text-[11px] text-muted-foreground">No stores selected</p>
          ) : (
            values.locationStocks.map((ls) => (
              <div key={ls.locationId} className="flex items-center justify-between text-muted-foreground">
                <span className="truncate">{ls.locationName.replace(/Godown/gi, "Store")}</span>
                <span className="font-mono font-medium text-foreground">{ls.quantity || 0} {primaryUnit?.symbol || "pcs"}</span>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
