"use client";

import React from "react";
import Link from "next/link";
import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ROUTES } from "@/lib/routes";
import type { ProductItem } from "../types";

export interface ProductsTableRowProps {
  product: ProductItem;
  isSelected: boolean;
  onToggleSelect: () => void;
  onEdit: () => void;
  onViewQr: () => void;
  onViewHistory: () => void;
  onTransfer: () => void;
  onArchive: () => void;
}

export function ProductsTableRow({
  product,
  isSelected,
  onToggleSelect,
  onEdit,
  onViewQr,
  onViewHistory,
  onTransfer,
  onArchive,
}: ProductsTableRowProps) {
  const unitSym = product.primaryUnit?.symbol || product.unit || "pcs";
  const retail = Number(product.price) || 0;
  const cost = Number(product.costPrice) || 0;
  const marginPct = retail > 0 && cost > 0 ? (((retail - cost) / retail) * 100).toFixed(1) : null;
  const isLow = product.stockQuantity <= product.minStockThreshold;

  return (
    <TableRow className="hover:bg-muted/30 transition-colors h-10">
      <TableCell className="px-2.5 py-1.5">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          aria-label={`Select ${product.name}`}
          className="h-3.5 w-3.5 rounded-sm border-border accent-primary cursor-pointer"
        />
      </TableCell>

      <TableCell className="py-1.5 whitespace-nowrap">
        <Link href={ROUTES.PRODUCT_DETAILS(product.id)} className="font-mono text-xs font-bold text-primary hover:underline">
          {product.sku}
        </Link>
      </TableCell>

      <TableCell className="py-1.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
        {product.barcode || "—"}
      </TableCell>

      <TableCell className="py-1.5 max-w-[220px]">
        <Link href={ROUTES.PRODUCT_DETAILS(product.id)} className="font-medium text-xs text-foreground hover:text-primary truncate block">
          {product.name}
        </Link>
      </TableCell>

      <TableCell className="py-1.5 text-xs text-muted-foreground whitespace-nowrap">
        {product.brand || "—"}
      </TableCell>

      <TableCell className="py-1.5 whitespace-nowrap">
        {product.category ? (
          <Badge variant="outline" className="text-[10px] font-normal gap-1">
            <DynamicIcon name={product.category.icon || "category"} className="text-[11px] text-primary" />
            <span>{product.category.name}</span>
          </Badge>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </TableCell>

      <TableCell className="py-1.5 whitespace-nowrap">
        <Badge variant="secondary" className="text-[10px] font-mono">{unitSym}</Badge>
      </TableCell>

      <TableCell className="py-1.5 text-right font-mono text-xs text-muted-foreground whitespace-nowrap">
        {cost > 0 ? `Rs ${cost.toFixed(2)}` : "—"}
      </TableCell>

      <TableCell className="py-1.5 text-right font-mono text-xs font-semibold text-foreground whitespace-nowrap">
        Rs {retail.toFixed(2)}
      </TableCell>

      <TableCell className="py-1.5 text-right font-mono text-xs whitespace-nowrap">
        {marginPct !== null ? (
          <span className={Number(marginPct) >= 15 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}>
            {marginPct}%
          </span>
        ) : "—"}
      </TableCell>

      <TableCell className="py-1.5 text-right whitespace-nowrap">
        <Badge variant={isLow ? "destructive" : "secondary"} className="text-[10px] font-mono">
          {product.stockQuantity} {unitSym}
        </Badge>
      </TableCell>

      <TableCell className="py-1.5 text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon" title="Actions">
              <GoogleIcon name="more_vert" className="text-base" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem asChild>
              <Link href={ROUTES.PRODUCT_DETAILS(product.id)} className="flex items-center gap-2 cursor-pointer">
                <GoogleIcon name="visibility" className="text-sm text-primary" />
                <span>View Details</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onEdit} className="gap-2 cursor-pointer">
              <GoogleIcon name="edit" className="text-sm text-primary" />
              <span>Edit Product</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onTransfer} className="gap-2 cursor-pointer">
              <GoogleIcon name="sync_alt" className="text-sm text-primary" />
              <span>Transfer Stock</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onViewQr} className="gap-2 cursor-pointer">
              <GoogleIcon name="qr_code_2" className="text-sm text-primary" />
              <span>Barcode &amp; QR</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onViewHistory} className="gap-2 cursor-pointer">
              <GoogleIcon name="history" className="text-sm text-primary" />
              <span>Activity Log</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onArchive} className="gap-2 cursor-pointer text-destructive focus:text-destructive">
              <GoogleIcon name="delete" className="text-sm" />
              <span>Archive / Disable</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}
