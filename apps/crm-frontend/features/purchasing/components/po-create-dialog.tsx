"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomSelect } from "@/components/ui/custom-select";
import { LabeledField } from "@/components/ui/labeled-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { ProductItem } from "@/features/products/types";
import type { PosStoreLocation } from "@/features/pos/types";
import type { PoDraftItem, SupplierRecord } from "../types";

export interface PoCreateDialogProps {
  isOpen: boolean;
  suppliers: SupplierRecord[];
  products: ProductItem[];
  locations: PosStoreLocation[];
  currencySymbol: string;
  onClose: () => void;
  onCreate: (payload: { supplierId: string; storeLocationId: string; notes?: string; items: PoDraftItem[] }) => Promise<void>;
}

export function PoCreateDialog({
  isOpen, suppliers, products, locations, currencySymbol, onClose, onCreate,
}: PoCreateDialogProps) {
  const [form, setForm] = React.useState<{
    supplierId: string; locationId: string; productId: string; qty: string; unitCost: string; notes: string; items: PoDraftItem[]; isSaving: boolean;
  }>({
    supplierId: suppliers[0]?.id || "", locationId: locations[0]?.id || "", productId: products[0]?.id || "",
    qty: "10", unitCost: "", notes: "", items: [], isSaving: false,
  });

  const handleAddItem = () => {
    const prod = products.find((p) => p.id === form.productId);
    if (!prod) return;
    const cost = Number(form.unitCost) > 0 ? Number(form.unitCost) : (Number(prod.costPrice) || Number(prod.price) || 0);
    const qty = Math.max(1, Number(form.qty) || 1);
    setForm((p) => {
      const existing = p.items.find((i) => i.productId === prod.id);
      const nextItems = existing
        ? p.items.map((i) => (i.productId === prod.id ? { ...i, orderedQty: i.orderedQty + qty, unitCost: cost } : i))
        : [...p.items, { productId: prod.id, productName: prod.name, orderedQty: qty, unitCost: cost }];
      return { ...p, items: nextItems, unitCost: "" };
    });
  };

  const handleSubmit = async () => {
    if (!form.supplierId || !form.locationId || !form.items.length) return;
    setForm((p) => ({ ...p, isSaving: true }));
    await onCreate({ supplierId: form.supplierId, storeLocationId: form.locationId, notes: form.notes || undefined, items: form.items });
    setForm((p) => ({ ...p, isSaving: false, items: [], notes: "" }));
  };

  const draftTotal = form.items.reduce((sum, i) => sum + i.orderedQty * i.unitCost, 0);

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Create Purchase Order</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <LabeledField label="Supplier" required>
              <CustomSelect value={form.supplierId} options={suppliers.map((s) => ({ value: s.id, label: s.name }))} onChange={(v) => setForm((p) => ({ ...p, supplierId: v }))} />
            </LabeledField>
            <LabeledField label="Receiving Store" required>
              <CustomSelect value={form.locationId} options={locations.map((l) => ({ value: l.id, label: l.name }))} searchable={false} onChange={(v) => setForm((p) => ({ ...p, locationId: v }))} />
            </LabeledField>
          </div>
          <div className="grid grid-cols-12 gap-2 items-end border border-border rounded-md p-2.5 bg-muted/20">
            <div className="col-span-6">
              <LabeledField label="Product">
                <CustomSelect value={form.productId} options={products.map((p) => ({ value: p.id, label: `${p.name} (${p.sku})` }))} onChange={(v) => setForm((p) => ({ ...p, productId: v }))} />
              </LabeledField>
            </div>
            <div className="col-span-2"><LabeledField label="Qty"><Input type="number" value={form.qty} onChange={(e) => setForm((p) => ({ ...p, qty: e.target.value }))} className="h-8 text-xs font-mono" /></LabeledField></div>
            <div className="col-span-2"><LabeledField label="Cost"><Input type="number" value={form.unitCost} placeholder="Auto" onChange={(e) => setForm((p) => ({ ...p, unitCost: e.target.value }))} className="h-8 text-xs font-mono" /></LabeledField></div>
            <div className="col-span-2"><Button type="button" variant="outline" size="sm" className="w-full h-8" onClick={handleAddItem}>Add</Button></div>
          </div>
          {form.items.length > 0 && (
            <div className="border border-border rounded-md divide-y divide-border/60 text-xs max-h-44 overflow-y-auto">
              {form.items.map((i) => (
                <div key={i.productId} className="flex items-center justify-between px-2.5 py-1.5 gap-2">
                  <span className="truncate">{i.productName} × {i.orderedQty}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-semibold">{currencySymbol} {(i.orderedQty * i.unitCost).toFixed(2)}</span>
                    <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setForm((p) => ({ ...p, items: p.items.filter((x) => x.productId !== i.productId) }))}>
                      <GoogleIcon name="close" className="text-xs text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1"><LabeledField label="Notes" optional><Input value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} placeholder="Expected delivery date, terms..." className="h-8 text-xs" /></LabeledField></div>
            <div className="text-right pt-4"><p className="text-[10px] text-muted-foreground">PO Total</p><p className="text-sm font-bold font-mono">{currencySymbol} {draftTotal.toFixed(2)}</p></div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" size="sm" disabled={!form.items.length || form.isSaving} onClick={() => void handleSubmit()}>{form.isSaving ? "Creating..." : "Create PO"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
