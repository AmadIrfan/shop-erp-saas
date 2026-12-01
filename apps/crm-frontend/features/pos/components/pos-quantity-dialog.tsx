"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LabeledField } from "@/components/ui/labeled-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { ProductItem } from "@/features/products/types";

export interface PosQuantityDialogProps {
  product: ProductItem | null;
  availableStock: number;
  currencySymbol: string;
  onClose: () => void;
  onConfirm: (product: ProductItem, quantity: number, unitType: "PRIMARY" | "LOOSE") => void;
}

const QUICK_QTY_CHIPS = [1, 2, 5, 10, 20];

export function PosQuantityDialog({
  product,
  availableStock,
  currencySymbol,
  onClose,
  onConfirm,
}: PosQuantityDialogProps) {
  const [state, setState] = React.useState<{ qty: string; unitType: "PRIMARY" | "LOOSE" }>({
    qty: "1",
    unitType: "PRIMARY",
  });

  React.useEffect(() => {
    if (product) setState({ qty: "1", unitType: "PRIMARY" });
  }, [product]);

  if (!product) return null;

  const primaryPrice = Number(product.price) || 0;
  const factor = Number(product.packConversionFactor) || 1;
  const loosePrice = Number(product.loosePrice) || (factor > 0 ? primaryPrice / factor : primaryPrice);
  const unitPrice = state.unitType === "LOOSE" ? loosePrice : primaryPrice;
  const primarySym = product.primaryUnit?.symbol || product.unit || "pcs";
  const looseSym = product.secondaryUnit?.symbol || "unit";
  const unitSymbol = state.unitType === "LOOSE" ? looseSym : primarySym;
  const parsedQty = Math.max(0.01, Number(state.qty) || 1);

  const handleConfirm = () => {
    onConfirm(product, parsedQty, state.unitType);
    onClose();
  };

  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm">
            <GoogleIcon name="inventory_2" className="text-primary text-base" />
            <span className="truncate">{product.name}</span>
          </DialogTitle>
          <DialogDescription className="font-mono text-[11px]">
            {product.sku} • Available: {availableStock} {primarySym}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {product.allowLooseSale && (
            <OptionButtonGroup
              label="Selling Unit"
              required
              value={state.unitType}
              options={[
                { value: "PRIMARY" as const, label: primarySym, badge: `${currencySymbol} ${primaryPrice.toFixed(2)}` },
                { value: "LOOSE" as const, label: looseSym, badge: `${currencySymbol} ${loosePrice.toFixed(2)}` },
              ]}
              onChange={(v) => setState((p) => ({ ...p, unitType: v }))}
            />
          )}

          <LabeledField label={`Quantity (${unitSymbol})`} required>
            <Input
              autoFocus
              type="number"
              min={0.01}
              step="any"
              value={state.qty}
              onChange={(e) => setState((p) => ({ ...p, qty: e.target.value }))}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleConfirm(); } }}
              className="h-9 font-mono text-sm"
            />
          </LabeledField>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_QTY_CHIPS.map((n) => (
              <Button key={n} type="button" variant={Number(state.qty) === n ? "default" : "outline"} size="sm"
                onClick={() => setState((p) => ({ ...p, qty: String(n) }))} className="h-7 px-2.5 text-xs font-mono">
                {n}
              </Button>
            ))}
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-md bg-muted/40 border border-border text-xs">
            <span className="text-muted-foreground">Line Total</span>
            <span className="font-mono text-sm font-bold text-primary">{currencySymbol} {(parsedQty * unitPrice).toFixed(2)}</span>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" size="sm" onClick={handleConfirm}>
            <GoogleIcon name="add_shopping_cart" className="text-sm" /><span>Add to Invoice</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
