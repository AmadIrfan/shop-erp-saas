import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ProductPriceHistoryChart } from "./product-price-history-chart";
import type { ProductActivityItem, ProductItem } from "@/features/products/types";

export interface ProductDetailsTabProps {
  product: ProductItem;
  activities?: ProductActivityItem[];
  onOpenEdit?: () => void;
}

export function ProductDetailsTab({ product, activities = [], onOpenEdit }: ProductDetailsTabProps) {
  const specs = product.specifications;
  const cost = Number(product.costPrice) || 0;
  const price = Number(product.price) || 0;
  const profitMargin = price > 0 && cost > 0 ? (((price - cost) / price) * 100).toFixed(1) : null;

  return (
    <div className="space-y-4">
      {/* 1. General & Classification Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 bg-card border-border rounded-md shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-border/60">
            <div className="flex items-center gap-2">
              <GoogleIcon name="inventory_2" className="text-primary text-lg" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">Core Classification</h3>
            </div>
            {onOpenEdit && (
              <Button type="button" variant="ghost" size="sm" onClick={onOpenEdit}>
                <GoogleIcon name="edit" className="text-xs" />
                <span>Edit</span>
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div><p className="text-muted-foreground text-[11px]">Product Name</p><p className="font-semibold text-foreground mt-0.5">{product.name}</p></div>
            <div><p className="text-muted-foreground text-[11px]">SKU Code</p><p className="font-mono font-bold text-primary mt-0.5">{product.sku}</p></div>
            <div><p className="text-muted-foreground text-[11px]">Barcode / Scan Code</p><p className="font-mono text-foreground mt-0.5">{product.barcode || "—"}</p></div>
            <div><p className="text-muted-foreground text-[11px]">Brand / Manufacturer</p><p className="font-medium text-foreground mt-0.5">{product.brand || "Standard"}</p></div>
            <div><p className="text-muted-foreground text-[11px]">Category</p><Badge variant="outline" className="mt-0.5 text-[10px]">{product.category?.name || "General"}</Badge></div>
            <div><p className="text-muted-foreground text-[11px]">Subcategory</p><p className="text-foreground mt-0.5">{product.subcategory?.name || "—"}</p></div>
          </div>
        </Card>

        {/* 2. Pricing & Units Card */}
        <Card className="p-4 bg-card border-border rounded-md shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-border/60">
            <div className="flex items-center gap-2">
              <GoogleIcon name="payments" className="text-emerald-500 text-lg" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">Pricing &amp; Unit Economics</h3>
            </div>
            {onOpenEdit && (
              <Button type="button" variant="ghost" size="sm" onClick={onOpenEdit}>
                <GoogleIcon name="edit" className="text-xs" />
                <span>Update Price</span>
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-muted-foreground text-[11px]">Retail Selling Price</p>
              <p className="text-base font-bold text-foreground mt-0.5">Rs {product.price}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[11px]">Purchase Cost Price</p>
              <p className="text-base font-semibold text-muted-foreground mt-0.5">
                {product.costPrice ? `Rs ${product.costPrice}` : "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-[11px]">Gross Margin</p>
              <p className="font-semibold text-emerald-600 mt-0.5">
                {profitMargin ? `${profitMargin}% profit` : "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-[11px]">Primary Unit (UOM)</p>
              <p className="font-mono font-medium text-foreground mt-0.5">
                {product.primaryUnit?.name || product.unit} ({product.primaryUnit?.symbol || "pcs"})
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-[11px]">Loose / Cut Selling</p>
              {product.allowLooseSale && product.loosePrice ? (
                <p className="font-mono font-semibold text-primary mt-0.5">
                  Rs {product.loosePrice} / {product.secondaryUnit?.symbol || "unit"} ({product.packConversionFactor || "1"} per {product.primaryUnit?.symbol || "pack"})
                </p>
              ) : (
                <Badge variant="outline" className="mt-0.5 text-[10px]">
                  {product.primaryUnit?.allowDecimal ? "Fractional Allowed" : "Sold Whole Only"}
                </Badge>
              )}
            </div>
            <div>
              <p className="text-muted-foreground text-[11px]">Low Stock Threshold</p>
              <p className="font-mono text-rose-500 font-bold mt-0.5">
                {product.minStockThreshold} {product.primaryUnit?.symbol || "pcs"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* 2B. Price & Cost History Graph */}
      <ProductPriceHistoryChart
        currentPrice={product.price}
        currentCost={product.costPrice}
        activities={activities}
      />

      {/* 3. Measurements & Technical Specifications Card */}
      <Card className="p-4 bg-card border-border rounded-md shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2">
            <GoogleIcon name="straighten" className="text-blue-500 text-lg" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Measurements &amp; Technical Specifications
            </h3>
          </div>
          {onOpenEdit && (
            <Button type="button" variant="ghost" size="sm" onClick={onOpenEdit}>
              <GoogleIcon name="edit" className="text-xs" />
              <span>Edit Specs</span>
            </Button>
          )}
        </div>

        {specs?.measurements && specs.measurements.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-1">
            {specs.measurements.map((m) => (
              <div
                key={m.id}
                className="px-2.5 py-1.5 rounded-md border border-border bg-muted/30 text-xs flex items-center gap-1.5"
              >
                <span className="text-muted-foreground">{m.attribute}:</span>
                <span className="font-mono font-semibold text-foreground">
                  {m.value} {m.unitSymbol}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <p className="text-muted-foreground text-[11px]">Length</p>
            <p className="font-mono font-medium text-foreground mt-0.5">
              {specs?.dimensionLength ? `${specs.dimensionLength} ${specs.dimensionUnit || "FT"}` : "—"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-[11px]">Width</p>
            <p className="font-mono font-medium text-foreground mt-0.5">
              {specs?.dimensionWidth ? `${specs.dimensionWidth} ${specs.dimensionUnit || "FT"}` : "—"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-[11px]">Thickness / Depth</p>
            <p className="font-mono font-medium text-foreground mt-0.5">
              {specs?.dimensionThickness ? `${specs.dimensionThickness} in` : "—"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-[11px]">Measurement Summary</p>
            <p className="font-semibold text-foreground mt-0.5">
              {specs?.dimensionLabel || "—"}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-muted-foreground text-[11px]">Grade / Material Spec</p>
            <p className="font-medium text-foreground mt-0.5">
              {specs?.densityOrGrade || "Standard Commercial Grade"}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-muted-foreground text-[11px]">Color / Finish</p>
            <p className="font-medium text-foreground mt-0.5">
              {specs?.colorOrFinish || "Standard Manufacturer Finish"}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

