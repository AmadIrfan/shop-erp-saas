"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { ProductItem } from "@/features/products/types";

export interface PosSearchDialogProps {
  isOpen: boolean;
  products: ProductItem[];
  storeLocationId: string;
  currencySymbol: string;
  onClose: () => void;
  onSelectProduct: (product: ProductItem) => void;
}

export function PosSearchDialog({
  isOpen,
  products,
  storeLocationId,
  currencySymbol,
  onClose,
  onSelectProduct,
}: PosSearchDialogProps) {
  const [state, setState] = React.useState<{ query: string; activeIdx: number }>({
    query: "",
    activeIdx: 0,
  });

  const matches = React.useMemo(() => {
    const q = state.query.trim().toLowerCase();
    const list = q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            (p.barcode && p.barcode.toLowerCase().includes(q)) ||
            (p.brand && p.brand.toLowerCase().includes(q)) ||
            (p.category?.name && p.category.name.toLowerCase().includes(q))
        )
      : products;
    return list.slice(0, 12);
  }, [state.query, products]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setState((p) => ({ ...p, activeIdx: Math.min(Math.max(0, matches.length - 1), p.activeIdx + 1) }));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setState((p) => ({ ...p, activeIdx: Math.max(0, p.activeIdx - 1) }));
    } else if (e.key === "Enter" && matches[state.activeIdx]) {
      e.preventDefault();
      onSelectProduct(matches[state.activeIdx]);
      setState({ query: "", activeIdx: 0 });
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setState({ query: "", activeIdx: 0 });
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-xl p-0 overflow-hidden gap-0">
        <DialogHeader className="px-4 py-3 border-b border-border">
          <DialogTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <GoogleIcon name="search" className="text-primary text-base" />
            Quick Product Search (↑/↓ to navigate, Enter to select)
          </DialogTitle>
        </DialogHeader>

        <div className="p-3 border-b border-border bg-muted/20">
          <div className="relative">
            <GoogleIcon name="search" className="text-primary text-base absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              autoFocus
              value={state.query}
              onChange={(e) => setState({ query: e.target.value, activeIdx: 0 })}
              onKeyDown={handleKeyDown}
              placeholder="Type product name, SKU, brand, or category..."
              className="h-9 pl-9 text-xs"
            />
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-border">
          {matches.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">No matching products found.</div>
          ) : (
            matches.map((prod, idx) => {
              const stock = prod.locations.find((l) => l.locationId === storeLocationId)?.quantity ?? 0;
              const isSelected = idx === state.activeIdx;
              return (
                <Button
                  key={prod.id}
                  type="button"
                  variant={isSelected ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => {
                    onSelectProduct(prod);
                    setState({ query: "", activeIdx: 0 });
                  }}
                  className="w-full justify-between h-auto py-2.5 px-4 rounded-none"
                >
                  <div className="text-left min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{prod.name}</p>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      {prod.sku} {prod.category?.name ? `• ${prod.category.name}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={stock > 0 ? "secondary" : "destructive"} className="text-[10px] font-mono">
                      Stock: {stock}
                    </Badge>
                    <span className="font-mono text-xs font-bold text-primary">
                      {currencySymbol} {prod.price}
                    </span>
                  </div>
                </Button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
