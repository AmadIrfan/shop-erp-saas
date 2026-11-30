"use client";

import React from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead } from "@/components/ui/table";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ProductsTableRow } from "./products-table-row";
import { useCatalogStore } from "@/stores/use-catalog-store";
import type { ProductItem } from "../types";

export interface ProductsTableProps {
  products: ProductItem[];
  isLoading: boolean;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onEdit: (product: ProductItem) => void;
  onViewQr: (product: ProductItem) => void;
  onViewHistory: (product: ProductItem) => void;
  onTransfer: (product: ProductItem) => void;
  onArchive: (product: ProductItem) => void;
}

export function ProductsTable({
  products,
  isLoading,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onViewQr,
  onViewHistory,
  onTransfer,
  onArchive,
}: ProductsTableProps) {
  const storeName = useCatalogStore((s) => s.storeConfig?.storeName);
  const allSelected = products.length > 0 && selectedIds.length === products.length;

  return (
    <div className="rounded-md border border-border overflow-x-auto bg-card/50 shadow-xs">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent h-9">
            <TableHead className="w-9 px-2.5">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAll}
                aria-label="Select all products"
                className="h-3.5 w-3.5 rounded-sm border-border accent-primary cursor-pointer"
              />
            </TableHead>
            <TableHead className="text-xs font-bold text-foreground whitespace-nowrap">SKU</TableHead>
            <TableHead className="text-xs font-bold text-foreground whitespace-nowrap">Barcode</TableHead>
            <TableHead className="min-w-[180px] text-xs font-bold text-foreground">Product Name</TableHead>
            <TableHead className="text-xs font-bold text-foreground whitespace-nowrap">Brand</TableHead>
            <TableHead className="text-xs font-bold text-foreground whitespace-nowrap">Category</TableHead>
            <TableHead className="text-xs font-bold text-foreground whitespace-nowrap">Unit</TableHead>
            <TableHead className="text-right text-xs font-bold text-foreground whitespace-nowrap">Cost</TableHead>
            <TableHead className="text-right text-xs font-bold text-foreground whitespace-nowrap">Retail</TableHead>
            <TableHead className="text-right text-xs font-bold text-foreground whitespace-nowrap">Margin</TableHead>
            <TableHead className="text-right text-xs font-bold text-foreground whitespace-nowrap">Total Stock</TableHead>
            <TableHead className="w-12 text-right text-xs font-bold text-foreground">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            <TableSkeleton rows={6} cols={12} />
          ) : products.length === 0 ? (
            <tr>
              <td colSpan={12} className="py-12 text-center">
                <EmptyState
                  icon="inventory_2"
                  title="No Products Found"
                  description="No products match your search query or selected filters. Click Add Product to create your first item."
                />
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <ProductsTableRow
                key={product.id}
                product={product}
                isSelected={selectedIds.includes(product.id)}
                onToggleSelect={() => onToggleSelect(product.id)}
                onEdit={() => onEdit(product)}
                onViewQr={() => onViewQr(product)}
                onViewHistory={() => onViewHistory(product)}
                onTransfer={() => onTransfer(product)}
                onArchive={() => onArchive(product)}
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
