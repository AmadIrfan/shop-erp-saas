"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { CustomSelect } from "@/components/ui/custom-select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { LabeledField } from "@/components/ui/labeled-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { apiClient } from "@/lib/api-client";
import { formatLocalDateTime } from "@/lib/date-utils";
import { ROUTES } from "@/lib/routes";
import { createPurchaseOrderAction, fetchPurchaseOrdersAction, receivePurchaseOrderAction } from "../actions";
import type { PurchaseOrderRecord, SupplierRecord } from "../types";
import type { ProductItem } from "@/features/products/types";
import type { PosStoreLocation } from "@/features/pos/types";

export function PurchasesView({
  initialOrders, suppliers, products, locations, currencySymbol,
}: {
  initialOrders: PurchaseOrderRecord[];
  suppliers: SupplierRecord[];
  products: ProductItem[];
  locations: PosStoreLocation[];
  currencySymbol: string;
}) {
  const router = useRouter();
  const [state, setState] = React.useState<{
    orders: PurchaseOrderRecord[]; search: string; isCreateOpen: boolean;
    supplierId: string; locationId: string; productId: string; qty: string; unitCost: string; notes: string;
    draftItems: Array<{ productId: string; productName: string; orderedQty: number; unitCost: number }>;
    receiveTarget: PurchaseOrderRecord | null; receiveQtys: Record<string, number>;
  }>({
    orders: initialOrders, search: "", isCreateOpen: false,
    supplierId: suppliers[0]?.id || "", locationId: locations[0]?.id || "", productId: products[0]?.id || "", qty: "10", unitCost: "", notes: "",
    draftItems: [], receiveTarget: null, receiveQtys: {},
  });

  const reload = async () => {
    const res = await fetchPurchaseOrdersAction();
    if (res.success && res.data) setState((p) => ({ ...p, orders: res.data! }));
  };

  const filtered = state.orders.filter((o) => {
    const q = state.search.trim().toLowerCase();
    return !q || o.poNumber.toLowerCase().includes(q) || o.supplierName.toLowerCase().includes(q);
  });

  const handleAddDraftItem = () => {
    const prod = products.find((p) => p.id === state.productId);
    if (!prod) return;
    const cost = Number(state.unitCost) > 0 ? Number(state.unitCost) : (Number(prod.costPrice) || Number(prod.price) || 0);
    const qty = Math.max(1, Number(state.qty) || 1);
    setState((p) => ({ ...p, draftItems: [...p.draftItems, { productId: prod.id, productName: prod.name, orderedQty: qty, unitCost: cost }], unitCost: "" }));
  };

  const handleCreatePo = async () => {
    if (!state.supplierId || !state.locationId || !state.draftItems.length) return;
    const res = await apiClient.execute(() => createPurchaseOrderAction({ supplierId: state.supplierId, storeLocationId: state.locationId, notes: state.notes, items: state.draftItems }), { loadingMessage: "Creating PO...", successMessage: "Purchase Order created" });
    if (res.success) { setState((p) => ({ ...p, isCreateOpen: false, draftItems: [], notes: "" })); await reload(); }
  };

  const handleReceive = async () => {
    if (!state.receiveTarget) return;
    const items = Object.entries(state.receiveQtys).filter(([, q]) => q > 0).map(([poItemId, receiveQty]) => ({ poItemId, receiveQty }));
    if (!items.length) return;
    const res = await apiClient.execute(() => receivePurchaseOrderAction(state.receiveTarget!.id, items), { loadingMessage: "Receiving stock...", successMessage: "Stock received & supplier payable updated" });
    if (res.success) { setState((p) => ({ ...p, receiveTarget: null, receiveQtys: {} })); await reload(); }
  };

  const columns: Array<DataTableColumn<PurchaseOrderRecord>> = [
    { key: "po", header: "PO #", render: (o) => <span className="font-mono font-bold text-primary">{o.poNumber}</span> },
    { key: "sup", header: "Supplier", render: (o) => <span className="font-semibold text-xs">{o.supplierName}</span> },
    { key: "loc", header: "Receiving Store", render: (o) => <span className="text-xs text-muted-foreground">{o.storeName}</span> },
    { key: "date", header: "Date", render: (o) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(o.createdAt)}</span> },
    { key: "status", header: "Status", render: (o) => <Badge variant={o.status === "RECEIVED" ? "secondary" : "outline"} className="text-[10px] font-mono">{o.status}</Badge> },
    { key: "total", header: "Total", align: "right", render: (o) => <span className="font-mono font-semibold">{currencySymbol} {Number(o.total).toFixed(2)}</span> },
    { key: "act", header: "Actions", align: "right", render: (o) => o.status !== "RECEIVED" ? (
      <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, receiveTarget: o, receiveQtys: Object.fromEntries(o.items.map((i) => [i.id, Math.max(0, Number(i.orderedQty) - Number(i.receivedQty))])) }))}>Receive</Button>
    ) : null },
  ];

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2.5">
        <div className="flex items-center gap-2.5"><PageBackButton href={ROUTES.DASHBOARD} label="Back" /><div><h1 className="text-sm font-bold flex items-center gap-1.5"><GoogleIcon name="inventory" className="text-primary text-base" />Purchase Orders ({filtered.length})</h1><p className="text-[11px] text-muted-foreground">Order inventory from suppliers and receive shipments into store stock.</p></div></div>
        <div className="flex items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.SUPPLIERS)}><GoogleIcon name="factory" className="text-sm" /><span>Suppliers</span></Button>
          <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, isCreateOpen: true }))}><GoogleIcon name="add" className="text-sm" /><span>New PO</span></Button>
        </div>
      </div>
      <Card className="p-2.5 bg-card border-border rounded-md space-y-2">
        <div className="w-full sm:w-72"><AppSearchBar value={state.search} onChange={(v) => setState((p) => ({ ...p, search: v }))} placeholder="Search PO # or supplier..." /></div>
        <DataTable columns={columns} data={filtered} keyExtractor={(o) => o.id} emptyState={{ icon: "inventory", title: "No purchase orders yet" }} />
      </Card>
      <Dialog open={state.isCreateOpen} onOpenChange={(o) => !o && setState((p) => ({ ...p, isCreateOpen: false }))}>
        <DialogContent className="max-w-lg"><DialogHeader><DialogTitle>Create Purchase Order</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <LabeledField label="Supplier" required><CustomSelect value={state.supplierId} options={suppliers.map((s) => ({ value: s.id, label: s.name }))} onChange={(v) => setState((p) => ({ ...p, supplierId: v }))} /></LabeledField>
              <LabeledField label="Destination Store" required><CustomSelect value={state.locationId} options={locations.map((l) => ({ value: l.id, label: l.name }))} onChange={(v) => setState((p) => ({ ...p, locationId: v }))} /></LabeledField>
            </div>
            <div className="flex items-end gap-2">
              <div className="flex-1"><LabeledField label="Product"><CustomSelect value={state.productId} options={products.map((p) => ({ value: p.id, label: `${p.name} (${p.sku})` }))} onChange={(v) => setState((p) => ({ ...p, productId: v }))} /></LabeledField></div>
              <div className="w-20"><LabeledField label="Qty"><Input type="number" value={state.qty} onChange={(e) => setState((p) => ({ ...p, qty: e.target.value }))} className="h-9 text-xs font-mono" /></LabeledField></div>
              <div className="w-24"><LabeledField label="Unit Cost"><Input type="number" value={state.unitCost} onChange={(e) => setState((p) => ({ ...p, unitCost: e.target.value }))} placeholder="Auto" className="h-9 text-xs font-mono" /></LabeledField></div>
              <Button type="button" variant="outline" size="sm" onClick={handleAddDraftItem}>Add</Button>
            </div>
            {state.draftItems.length > 0 && (
              <div className="border border-border rounded-md divide-y divide-border/50 max-h-40 overflow-y-auto">
                {state.draftItems.map((d, i) => <div key={i} className="flex justify-between px-2.5 py-1.5 font-mono"><span>{d.productName} × {d.orderedQty}</span><span>{currencySymbol} {(d.orderedQty * d.unitCost).toFixed(2)}</span></div>)}
              </div>
            )}
          </div>
          <DialogFooter><Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isCreateOpen: false }))}>Cancel</Button><Button type="button" size="sm" disabled={!state.draftItems.length} onClick={() => void handleCreatePo()}>Create PO</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(state.receiveTarget)} onOpenChange={(o) => !o && setState((p) => ({ ...p, receiveTarget: null }))}>
        <DialogContent className="max-w-md"><DialogHeader><DialogTitle>Receive Shipment — {state.receiveTarget?.poNumber}</DialogTitle></DialogHeader>
          <div className="border border-border rounded-md divide-y divide-border/50 max-h-60 overflow-y-auto text-xs">
            {state.receiveTarget?.items.map((it) => {
              const rem = Math.max(0, Number(it.orderedQty) - Number(it.receivedQty));
              return (
                <div key={it.id} className="flex items-center justify-between gap-2 px-3 py-2">
                  <div><p className="font-semibold">{it.productName}</p><p className="text-[10px] font-mono text-muted-foreground">Ordered: {it.orderedQty} • Received: {it.receivedQty}</p></div>
                  <Input type="number" min={0} max={rem} value={state.receiveQtys[it.id] ?? 0} onChange={(e) => setState((p) => ({ ...p, receiveQtys: { ...p.receiveQtys, [it.id]: Math.min(rem, Math.max(0, Number(e.target.value) || 0)) } }))} className="h-8 w-20 text-center font-mono text-xs" />
                </div>
              );
            })}
          </div>
          <DialogFooter><Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, receiveTarget: null }))}>Cancel</Button><Button type="button" size="sm" onClick={() => void handleReceive()}>Confirm Receive</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
