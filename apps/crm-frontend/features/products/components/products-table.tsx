"use client";

import React from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ProductsTableRow } from "./products-table-row";
import { useCatalogStore } from "@/stores/use-catalog-store";
import type { ProductItem } from "../types";

export interface ProductsTableProps {
  products: ProductItem[];
  isLoading: boolean;
  onEdit: (product: ProductItem) => void;
  onViewQr: (product: ProductItem) => void;
  onViewHistory: (product: ProductItem) => void;
  onTransfer: (product: ProductItem) => void;
}

export function ProductsTable({
  products,
  isLoading,
  onEdit,
  onViewQr,
  onViewHistory,
  onTransfer,
}: ProductsTableProps) {
  const storeName = useCatalogStore((s) => s.storeConfig?.storeName);
  return (
    <div className="rounded-md border border-border overflow-hidden bg-card/50 shadow-xs">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[120px] text-xs font-bold text-foreground">SKU / Barcode</TableHead>
            <TableHead className="min-w-[200px] text-xs font-bold text-foreground">Product & Specs</TableHead>
            <TableHead className="w-[160px] text-xs font-bold text-foreground">Category</TableHead>
            <TableHead className="w-[80px] text-xs font-bold text-foreground">Unit</TableHead>
            <TableHead className="w-[130px] text-xs font-bold text-foreground">Retail Price</TableHead>
            <TableHead className="min-w-[190px] text-xs font-bold text-foreground">Multi-Godown Stock</TableHead>
            <TableHead className="w-[140px] text-right text-xs font-bold text-foreground">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            <TableSkeleton rows={6} cols={7} />
          ) : products.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-12 text-center">
                <EmptyState
                  icon="inventory_2"
                  title="No Products Found"
                  description="No products match your search query or selected category filter. Click Add Product to create your first stock item."
                />
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <ProductsTableRow
                key={product.id}
                product={product}
                onEdit={onEdit}
                onViewQr={onViewQr}
                onViewHistory={onViewHistory}
                onTransfer={onTransfer}
              />
            ))
          )}
        </TableBody>
      </Table>

      {!isLoading && (
        <div className="px-4 py-2 bg-muted/20 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>Showing {products.length} product{products.length === 1 ? "" : "s"}</span>
          <span className="font-mono text-[11px]">{storeName || "Active Store POS"}</span>
        </div>
      )}
    </div>
  );
}
