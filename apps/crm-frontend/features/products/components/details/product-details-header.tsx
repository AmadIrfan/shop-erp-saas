"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";
import type { ProductItem } from "../../types";

export interface ProductDetailsHeaderProps {
  product: ProductItem;
  onOpenTransfer: () => void;
  onOpenEdit: () => void;
  onArchive: () => void;
}

export function ProductDetailsHeader({
  product,
  onOpenTransfer,
  onOpenEdit,
  onArchive,
}: ProductDetailsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
      <div>
        <div className="flex items-center gap-2">
          <Link
            href={ROUTES.PRODUCTS}
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            <GoogleIcon name="arrow_back" className="text-sm" />
            <span>Products Catalog</span>
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-xs font-semibold text-foreground truncate max-w-xs">{product.name}</span>
        </div>

        <div className="flex items-center gap-2.5 mt-1.5 flex-wrap">
          <h1 className="text-xl font-bold tracking-tight text-foreground">{product.name}</h1>
          <Badge variant="outline" className="font-mono text-xs font-bold text-primary">
            {product.sku}
          </Badge>
          {product.categories && product.categories.length > 0 ? (
            product.categories.map((c) => (
              <Badge key={c.id} variant="outline" className="text-xs gap-1">
                <DynamicIcon name={c.icon || "category"} className="text-xs text-primary" />
                <span>{c.name}</span>
                {c.isPrimary && <span className="text-[10px] text-amber-500 font-bold" title="Primary Category">★</span>}
              </Badge>
            ))
          ) : (
            <Badge variant="secondary" className="text-xs">
              {product.category?.name || "General"}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="outline" onClick={onOpenTransfer}>
          <GoogleIcon name="sync_alt" className="text-sm" />
          <span>Transfer Stock</span>
        </Button>

        <Button type="button" size="sm" onClick={onOpenEdit}>
          <GoogleIcon name="edit" className="text-sm" />
          <span>Edit Product</span>
        </Button>

        <Button type="button" size="sm" variant="destructive" onClick={onArchive}>
          <GoogleIcon name="delete" className="text-sm" />
          <span>Archive</span>
        </Button>
      </div>
    </div>
  );
}
