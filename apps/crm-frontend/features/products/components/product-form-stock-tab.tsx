"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export interface LocationStockEntry {
  locationId: string;
  locationName: string;
  quantity: number;
}

export interface ProductFormStockTabProps {
  allLocations: Array<{ id: string; name: string; code: string }>;
  locationStocks: LocationStockEntry[];
  totalAvailableStock: number;
  unitSymbol?: string;
  onLocationStocksChange: (next: LocationStockEntry[]) => void;
  onTotalAvailableStockChange: (nextTotal: number) => void;
}

export function ProductFormStockTab({
  allLocations,
  locationStocks,
  totalAvailableStock,
  unitSymbol = "pcs",
  onLocationStocksChange,
  onTotalAvailableStockChange,
}: ProductFormStockTabProps) {
  const allocatedTotal = locationStocks.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const selectedIds = new Set(locationStocks.map((ls) => ls.locationId));
  const remaining = Math.max(0, (Number(totalAvailableStock) || 0) - allocatedTotal);

  const formatStoreName = (name: string) => name.replace(/Godown/gi, "Store");

  const handleToggleStore = (loc: { id: string; name: string }) => {
    if (selectedIds.has(loc.id)) {
      const next = locationStocks.filter((ls) => ls.locationId !== loc.id);
      onLocationStocksChange(next);
      onTotalAvailableStockChange(next.reduce((s, item) => s + (Number(item.quantity) || 0), 0));
      return;
    }

    const initialQty = locationStocks.length === 0 && totalAvailableStock > 0 ? totalAvailableStock : remaining;
    const next = [...locationStocks, { locationId: loc.id, locationName: loc.name, quantity: initialQty }];
    onLocationStocksChange(next);
    const nextSum = next.reduce((s, item) => s + (Number(item.quantity) || 0), 0);
    if (nextSum > totalAvailableStock) onTotalAvailableStockChange(nextSum);
  };

  const handleQuantityChange = (locationId: string, qty: number) => {
    const safeQty = Math.max(0, qty);
    const next = locationStocks.map((ls) => (ls.locationId === locationId ? { ...ls, quantity: safeQty } : ls));
    onLocationStocksChange(next);
    onTotalAvailableStockChange(next.reduce((s, item) => s + (Number(item.quantity) || 0), 0));
  };

  const handleTotalInputChange = (nextTotal: number) => {
    const safeTotal = Math.max(0, nextTotal);
    onTotalAvailableStockChange(safeTotal);
    if (locationStocks.length === 1) {
      onLocationStocksChange([{ ...locationStocks[0], quantity: safeTotal }]);
    }
  };

  return (
    <div className="space-y-3 py-1">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-primary/10 border border-primary/20 rounded-md">
        <div className="flex items-center gap-2">
          <GoogleIcon name="storefront" className="text-primary text-xl" />
          <div>
            <p className="text-xs font-semibold text-foreground">Total Available Stock</p>
            <p className="text-[10px] text-muted-foreground">
              Enter total stock or allocate across selected stores below
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            value={totalAvailableStock}
            onChange={(e) => handleTotalInputChange(Number(e.target.value) || 0)}
            className="h-8 w-24 text-xs font-mono font-bold text-right bg-background"
          />
          <span className="text-xs font-mono text-muted-foreground">{unitSymbol}</span>
          <Badge variant={remaining === 0 ? "secondary" : "outline"} className="text-[10px] font-mono">
            Allocated: {allocatedTotal} {unitSymbol}
          </Badge>
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] font-medium text-muted-foreground">
          Select Stores to Hold Stock (Click to select or unselect):
        </p>
        <div className="flex flex-wrap gap-1.5">
          {allLocations.map((loc) => {
            const isSelected = selectedIds.has(loc.id);
            return (
              <Button
                key={loc.id}
                type="button"
                variant={isSelected ? "default" : "outline"}
                size="sm"
                onClick={() => handleToggleStore(loc)}
              >
                <GoogleIcon name={isSelected ? "check_circle" : "add_circle_outline"} className="text-sm" />
                <span>{formatStoreName(loc.name)}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {locationStocks.length === 0 ? (
        <div className="p-4 border border-dashed border-border rounded-md text-center text-xs text-muted-foreground">
          No stores selected. Click a store above to assign opening stock.
        </div>
      ) : (
        <div className="space-y-2">
          {locationStocks.map((ls) => (
            <div
              key={ls.locationId}
              className="flex items-center justify-between gap-3 p-2.5 bg-card border border-border rounded-md"
            >
              <div className="flex items-center gap-2 min-w-0">
                <GoogleIcon name="store" className="text-primary text-base shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {formatStoreName(ls.locationName)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Selected store location</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Input
                  type="number"
                  min={0}
                  value={ls.quantity}
                  onChange={(e) => handleQuantityChange(ls.locationId, Number(e.target.value) || 0)}
                  className="h-8 w-24 text-xs font-mono text-right"
                />
                <span className="text-xs text-muted-foreground w-8">{unitSymbol}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleToggleStore({ id: ls.locationId, name: ls.locationName })}
                  title="Unselect store"
                >
                  <GoogleIcon name="close" className="text-sm" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
