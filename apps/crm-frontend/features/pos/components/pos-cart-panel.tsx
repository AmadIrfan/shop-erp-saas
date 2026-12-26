"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { CategoryItem, ProductItem } from "@/features/products/types";

export interface PosCartPanelProps {
  scannerRef: React.RefObject<HTMLInputElement | null>;
  categories: CategoryItem[];
  storeLocationId: string;
  barcodeQuery: string;
  catalogTab: "products" | "categories";
  selectedCategoryId: string;
  products: ProductItem[];
  currencySymbol: string;
  searchHotkey: string;
  barcodeHotkey: string;
  onBarcodeChange: (q: string) => void;
  onScanSubmit: () => void;
  onOpenSearchPopup: () => void;
  onCatalogTabChange: (tab: "products" | "categories") => void;
  onSelectCategory: (catId: string) => void;
  onPickProduct: (prod: ProductItem) => void;
}

export function PosCartPanel({
  scannerRef, categories, storeLocationId, barcodeQuery, catalogTab,
  selectedCategoryId, products, currencySymbol, searchHotkey, barcodeHotkey,
  onBarcodeChange, onScanSubmit, onOpenSearchPopup,
  onCatalogTabChange, onSelectCategory, onPickProduct,
}: PosCartPanelProps) {
  const categoryProducts = React.useMemo(() => {
    if (!selectedCategoryId) return products.slice(0, 18);
    return products.filter(
      (p) => p.categoryId === selectedCategoryId || p.subcategoryId === selectedCategoryId || p.categoryIds?.includes(selectedCategoryId)
    );
  }, [products, selectedCategoryId]);

  const renderProductGrid = (list: ProductItem[]) =>
    list.length === 0 ? (
      <p className="py-10 text-center text-xs text-muted-foreground col-span-full">No products in this selection.</p>
    ) : (
      list.slice(0, 24).map((prod) => {
        const stock = prod.locations.find((l) => l.locationId === storeLocationId)?.quantity ?? 0;
        return (
          <Button
            key={prod.id}
            type="button"
            variant="outline"
            size="sm"
            disabled={stock <= 0}
            onClick={() => onPickProduct(prod)}
            className="h-auto p-2.5 flex flex-col items-start justify-between gap-1 text-left"
          >
            <div className="w-full flex items-center justify-between gap-1">
              <span className="font-mono text-[10px] text-primary truncate">{prod.sku}</span>
              <Badge variant={stock > 0 ? "secondary" : "destructive"} className="text-[9px] font-mono">{stock}</Badge>
            </div>
            <p className="text-xs font-semibold text-foreground truncate w-full">{prod.name}</p>
            <span className="font-mono text-[11px] font-bold text-foreground">{currencySymbol} {prod.price}</span>
          </Button>
        );
      })
    );

  return (
    <Card className="p-3.5 bg-card border-border rounded-md space-y-3">
      {/* Dual Input Bar: Barcode Scan + Search Popup */}
      <div data-tour="pos-search" className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
        <div className="sm:col-span-5 relative">
          <GoogleIcon name="barcode_scanner" className="text-primary text-base absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            ref={scannerRef}
            value={barcodeQuery}
            onChange={(e) => onBarcodeChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onScanSubmit(); } }}
            placeholder={`Scan barcode (${barcodeHotkey})...`}
            className="h-9 pl-9 text-xs font-mono"
          />
        </div>
        <div className="sm:col-span-7">
          <Button type="button" variant="outline" size="sm" onClick={onOpenSearchPopup} className="w-full h-9 justify-between font-normal text-muted-foreground">
            <span className="flex items-center gap-2"><GoogleIcon name="search" className="text-primary text-base" />Search products by name or SKU...</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded-sm bg-muted border border-border">{searchHotkey}</kbd>
          </Button>
        </div>
      </div>

      {/* Product Selection Tabs: Products vs Categories */}
      <Tabs value={catalogTab} onValueChange={(v) => onCatalogTabChange(v as "products" | "categories")}>
        <TabsList>
          <TabsTrigger value="products" className="text-xs gap-1.5">
            <GoogleIcon name="inventory_2" className="text-sm" />
            <span>Products (Alt+1)</span>
          </TabsTrigger>
          <TabsTrigger value="categories" className="text-xs gap-1.5">
            <GoogleIcon name="category" className="text-sm" />
            <span>Categories (Alt+2)</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="mt-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[540px] overflow-y-auto pr-0.5">
            {renderProductGrid(products)}
          </div>
        </TabsContent>

        <TabsContent value="categories" className="mt-2.5 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                type="button"
                variant={selectedCategoryId === cat.id ? "default" : "outline"}
                size="sm"
                onClick={() => onSelectCategory(cat.id)}
              >
                <DynamicIcon name={cat.icon || "category"} className="text-sm" />
                <span>{cat.name}</span>
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[470px] overflow-y-auto pr-0.5">
            {renderProductGrid(categoryProducts)}
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
