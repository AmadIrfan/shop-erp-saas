"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { PurchaseOrderRecord } from "../types";

export interface PoReceiveDialogProps {
  order: PurchaseOrderRecord | null;
  currencySymbol: string;
  onClose: () => void;
  onReceive: (poId: string, items: Array<{ poItemId: string; receiveQty: number }>, updateCostPrice: boolean) => Promise<void>;
}

export function PoReceiveDialog({ order, currencySymbol, onClose, onReceive }: PoReceiveDialogProps) {
  const [state, setState] = React.useState<{
    qtys: Record<string, number>;
    updateCostPrice: boolean;
    isSaving: boolean;
  }>({ qtys: {}, updateCostPrice: true, isSaving: false });

  React.useEffect(() => {
    if (!order) return;
    const initial = Object.fromEntries(
      order.items.map((i) => [i.id, Math.max(0, Number(i.orderedQty) - Number(i.receivedQty))])
    );
    const t = setTimeout(() => setState({ qtys: initial, updateCostPrice: true, isSaving: false }), 0);
    return () => clearTimeout(t);
  }, [order]);

  const handleConfirm = async () => {
    if (!order) return;
    const items = Object.entries(state.qtys)
      .filter(([, q]) => q > 0)
      .map(([poItemId, receiveQty]) => ({ poItemId, receiveQty }));
    if (!items.length) return;
    setState((p) => ({ ...p, isSaving: true }));
    await onReceive(order.id, items, state.updateCostPrice);
    setState((p) => ({ ...p, isSaving: false }));
  };

  return (
    <Dialog open={Boolean(order)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Receive Stock — {order?.poNumber}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2.5 text-xs">
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {order?.items.map((item) => {
              const remaining = Math.max(0, Number(item.orderedQty) - Number(item.receivedQty));
              return (
                <div key={item.id} className="flex items-center justify-between gap-2 border border-border rounded-md p-2">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{item.productName}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">
                      Ordered: {Number(item.orderedQty)} • Received: {Number(item.receivedQty)} • Cost: {currencySymbol} {Number(item.unitCost).toFixed(2)}
                    </p>
                  </div>
                  <Input
                    type="number"
                    min={0}
                    max={remaining}
                    value={state.qtys[item.id] ?? 0}
                    onChange={(e) => setState((p) => ({ ...p, qtys: { ...p.qtys, [item.id]: Math.min(remaining, Math.max(0, Number(e.target.value) || 0)) } }))}
                    className="w-20 h-8 text-xs font-mono text-right"
                  />
                </div>
              );
            })}
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={state.updateCostPrice}
              onChange={(e) => setState((p) => ({ ...p, updateCostPrice: e.target.checked }))}
              className="rounded border-border"
            />
            <span>Update product cost price to latest PO unit cost</span>
          </label>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" size="sm" disabled={state.isSaving} onClick={() => void handleConfirm()}>
            {state.isSaving ? "Receiving..." : "Receive & Update Stock"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
