"use client";

import React from "react";
import Link from "next/link";
import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ProductsStockBadge } from "./products-stock-badge";
import { ROUTES } from "@/lib/routes";
import type { ProductItem } from "../types";

export interface ProductsTableRowProps {
  product: ProductItem;
  onEdit: (product: ProductItem) => void;
  onViewQr: (product: ProductItem) => void;
  onViewHistory: (product: ProductItem) => void;
  onTransfer: (product: ProductItem) => void;
}

export function ProductsTableRow({
  product,
  onEdit,
  onViewQr,
  onViewHistory,
  onTransfer,
}: ProductsTableRowProps) {
  const specs = product.specifications;
  const specParts: string[] = [];
  if (specs?.dimensionLabel) specParts.push(specs.dimensionLabel);
  if (specs?.densityOrGrade) specParts.push(specs.densityOrGrade);
  if (specs?.colorOrFinish) specParts.push(specs.colorOrFinish);

  return (
    <TableRow className="hover:bg-muted/30 transition-colors">
      <TableCell className="font-mono text-xs font-semibold py-3">
        <div className="flex flex-col">
          <span className="text-primary font-bold">{product.sku}</span>
          {product.barcode && (
            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
              <GoogleIcon name="barcode_scanner" className="text-xs" />
              {product.barcode}
            </span>
          )}
        </div>
      </TableCell>

      <TableCell className="py-3">
        <div className="flex flex-col">
          <Link
            href={ROUTES.PRODUCT_DETAILS(product.id)}
            className="font-semibold text-foreground text-xs hover:text-primary transition-colors hover:underline"
          >
            {product.name}
          </Link>
          {product.brand && (
            <span className="text-[11px] text-muted-foreground font-medium">
              Brand: {product.brand}
            </span>
          )}
          {specParts.length > 0 && (
            <div className="flex items-center gap-1 mt-0.5">
              <span className="px-1.5 py-0.2 rounded-sm bg-primary/10 text-primary text-[10px] font-medium border border-primary/20">
                {specParts.join(" • ")}
              </span>
            </div>
          )}
        </div>
      </TableCell>

      <TableCell className="py-3 text-xs">
        <div className="flex items-center gap-1.5">
          <GoogleIcon
            name={product.category?.icon || "category"}
            className="text-primary text-sm"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="font-medium text-foreground">
                {product.category?.name || "General"}
              </span>
              {product.categories && product.categories.length > 1 && (
                <Badge variant="outline" className="text-[9px] py-0 px-1 font-mono">
                  +{product.categories.length - 1}
                </Badge>
              )}
            </div>
            {product.subcategory && (
              <span className="text-[10px] text-muted-foreground">
                {product.subcategory.name}
              </span>
            )}
          </div>
        </div>
      </TableCell>

      <TableCell className="py-3 text-xs">
        <span className="font-mono font-medium px-2 py-0.5 rounded-sm bg-muted text-muted-foreground border border-border">
          {product.primaryUnit?.symbol || product.unit}
        </span>
      </TableCell>

      <TableCell className="py-3 text-xs">
        <div className="flex flex-col">
          <span className="font-bold text-foreground">Rs {product.price}</span>
          {product.costPrice && (
            <span className="text-[10px] text-muted-foreground">
              Cost: Rs {product.costPrice}
            </span>
          )}
        </div>
      </TableCell>

      <TableCell className="py-3">
        <ProductsStockBadge
          stockQuantity={product.stockQuantity}
          minStockThreshold={product.minStockThreshold}
          unitSymbol={product.primaryUnit?.symbol || product.unit}
          locations={product.locations}
        />
      </TableCell>

      <TableCell className="py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          <Link href={ROUTES.PRODUCT_DETAILS(product.id)}>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-muted-foreground hover:text-primary cursor-pointer"
              title="View Product Page & Tabs"
            >
              <GoogleIcon name="visibility" className="text-base" />
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewQr(product)}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
            title="View QR Code & Barcode"
          >
            <GoogleIcon name="qr_code_2" className="text-base" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewHistory(product)}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
            title="Audit Trail & Price History"
          >
            <GoogleIcon name="history" className="text-base" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onTransfer(product)}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
            title="Transfer Stock Between Godowns"
          >
            <GoogleIcon name="sync_alt" className="text-base" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(product)}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
            title="Edit Product"
          >
            <GoogleIcon name="edit" className="text-base" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

