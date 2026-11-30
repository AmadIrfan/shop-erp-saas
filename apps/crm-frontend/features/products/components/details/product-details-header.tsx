"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";
import type { ProductItem } from "../../types";

export interface ProductDetailsHeaderProps {
  product: ProductItem;
  onOpenTransfer: () => void;
  onOpenEdit: () => void;
}

export function ProductDetailsHeader({
  product,
  onOpenTransfer,
  onOpenEdit,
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
              <Badge
                key={c.id}
                variant="outline"
                className="text-xs gap-1 border-border/80"
                style={{
                  backgroundColor: `${c.colorBadge || "#4f46e5"}15`,
                  color: c.colorBadge || "#4f46e5",
                  borderColor: `${c.colorBadge || "#4f46e5"}35`,
                }}
              >
                <GoogleIcon name={c.icon || "category"} className="text-xs" />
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

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={onOpenTransfer}
          className="gap-1.5 h-8 text-xs rounded-md"
        >
          <GoogleIcon name="sync_alt" className="text-sm" />
          <span>Transfer Stock</span>
        </Button>

        <Button
          size="sm"
          onClick={onOpenEdit}
          className="gap-1.5 h-8 text-xs rounded-md"
        >
          <GoogleIcon name="edit" className="text-sm" />
          <span>Edit Product</span>
        </Button>
      </div>
    </div>
  );
}

