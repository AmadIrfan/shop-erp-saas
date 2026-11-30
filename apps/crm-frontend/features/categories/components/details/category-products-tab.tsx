"use client";

import React from "react";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { ROUTES } from "@/lib/routes";

export interface CategoryProductsTabProps {
  products: Array<{
    id: string;
    name: string;
    sku: string;
    price: string;
    stockQuantity: number;
    unit: string;
  }>;
}

export function CategoryProductsTab({ products }: CategoryProductsTabProps) {
  if (!products || products.length === 0) {
    return (
      <EmptyState
        icon="inventory_2"
        size="sm"
        title="No Products in this Category"
        description="There are currently no catalog items or SKUs categorized under this vertical."
        action={
          <Link href={ROUTES.PRODUCTS}>
            <Button size="sm" className="gap-1.5 text-xs h-7 rounded-sm">
              <GoogleIcon name="add" className="text-xs" />
              <span>Go to Products Catalog</span>
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between pb-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Assigned Products ({products.length})
        </h3>
      </div>

      <div className="rounded-md border border-border overflow-hidden bg-card/50 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[140px] text-xs font-bold text-foreground">SKU</TableHead>
              <TableHead className="text-xs font-bold text-foreground">Product Name</TableHead>
              <TableHead className="w-[140px] text-xs font-bold text-foreground">Retail Price</TableHead>
              <TableHead className="w-[120px] text-xs font-bold text-foreground">Stock Qty</TableHead>
              <TableHead className="w-[80px] text-xs font-bold text-foreground text-right">View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((prod) => (
              <TableRow key={prod.id} className="hover:bg-muted/30">
                <TableCell className="py-2.5 font-mono text-xs font-semibold text-primary">
                  {prod.sku}
                </TableCell>
                <TableCell className="py-2.5">
                  <Link
                    href={ROUTES.PRODUCT_DETAILS(prod.id)}
                    className="font-semibold text-xs text-foreground hover:text-primary transition-colors"
                  >
                    {prod.name}
                  </Link>
                </TableCell>
                <TableCell className="py-2.5 font-mono text-xs text-foreground">
                  Rs {Number(prod.price || 0).toFixed(2)}
                </TableCell>
                <TableCell className="py-2.5 font-mono text-xs text-foreground">
                  {prod.stockQuantity} {prod.unit || "pcs"}
                </TableCell>
                <TableCell className="py-2.5 text-right">
                  <Link href={ROUTES.PRODUCT_DETAILS(prod.id)}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-primary"
                      title="View Product Details"
                    >
                      <GoogleIcon name="visibility" className="text-xs" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

