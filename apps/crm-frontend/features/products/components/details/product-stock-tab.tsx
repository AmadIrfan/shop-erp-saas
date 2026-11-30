import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { ProductsStockBadge } from "../products-stock-badge";
import type { ProductItem } from "@/features/products/types";

export interface ProductStockTabProps {
  product: ProductItem;
  onOpenTransfer: () => void;
}

export function ProductStockTab({ product, onOpenTransfer }: ProductStockTabProps) {
  const totalStock = product.stockQuantity || 0;
  const cost = Number(product.costPrice) || 0;
  const totalValuation = (totalStock * cost).toFixed(2);
  const unitSymbol = product.primaryUnit?.symbol || product.unit;

  return (
    <div className="space-y-4">
      {/* 1. Quick Stats Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="p-3.5 bg-card border-border rounded-md shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Total Stock Quantity
            </p>
            <p className="text-xl font-bold font-mono text-foreground mt-0.5">
              {totalStock} {unitSymbol}
            </p>
          </div>
          <ProductsStockBadge
            stockQuantity={totalStock}
            minStockThreshold={product.minStockThreshold}
            unitSymbol={unitSymbol}
            locations={product.locations}
          />
        </Card>

        <Card className="p-3.5 bg-card border-border rounded-md shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Total Inventory Valuation
            </p>
            <p className="text-xl font-bold font-mono text-foreground mt-0.5">
              Rs {totalValuation}
            </p>
          </div>
          <div className="h-9 w-9 rounded-sm bg-primary/10 text-primary flex items-center justify-center">
            <GoogleIcon name="payments" className="text-lg" />
          </div>
        </Card>

        <Card className="p-3.5 bg-card border-border rounded-md shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Reorder Warning Point
            </p>
            <p className="text-xl font-bold font-mono text-rose-500 mt-0.5">
              {product.minStockThreshold} {unitSymbol}
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={onOpenTransfer} className="text-xs h-8 gap-1.5 rounded-md">
            <GoogleIcon name="sync_alt" className="text-sm" />
            <span>Transfer</span>
          </Button>
        </Card>
      </div>

      {/* 2. Godown / Location Breakdown Table */}
      <Card className="p-4 bg-card border-border rounded-md shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2">
            <GoogleIcon name="warehouse" className="text-teal-500 text-lg" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Multi-Godown Inventory Allocation
            </h3>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={onOpenTransfer}
            className="text-xs h-7 gap-1 rounded-sm text-primary hover:text-primary"
          >
            <GoogleIcon name="sync_alt" className="text-xs" />
            <span>Transfer Between Godowns</span>
          </Button>
        </div>

        {product.locations && product.locations.length > 0 ? (
          <div className="rounded-md border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[140px] text-xs font-bold text-foreground">Location Code</TableHead>
                  <TableHead className="text-xs font-bold text-foreground">Location Name & Type</TableHead>
                  <TableHead className="w-[160px] text-xs font-bold text-foreground text-right">Available Qty</TableHead>
                  <TableHead className="w-[180px] text-xs font-bold text-foreground text-right">Location Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {product.locations.map((loc) => {
                  const locVal = (loc.quantity * cost).toFixed(2);
                  return (
                    <TableRow key={loc.id || loc.locationId} className="hover:bg-muted/30">
                      <TableCell className="py-2.5 font-mono text-xs font-semibold text-primary">
                        {loc.locationCode || "GODOWN"}
                      </TableCell>
                      <TableCell className="py-2.5">
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-foreground">{loc.locationName}</span>
                          <span className="text-[10px] text-muted-foreground">{loc.locationType || "STORAGE"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-2.5 text-right font-mono font-bold text-xs text-foreground">
                        {loc.quantity} {unitSymbol}
                      </TableCell>
                      <TableCell className="py-2.5 text-right font-mono text-xs text-muted-foreground">
                        Rs {locVal}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState
            variant="zero_stock"
            icon="warehouse"
            title="Out of Stock / No Location Allocations"
            description="This product currently has zero recorded inventory across all store godowns and counters."
            action={
              <Button size="sm" onClick={onOpenTransfer} className="text-xs gap-1.5 rounded-md">
                <GoogleIcon name="sync_alt" className="text-xs" />
                <span>Allocate / Transfer Stock</span>
              </Button>
            }
          />
        )}
      </Card>
    </div>
  );
}
