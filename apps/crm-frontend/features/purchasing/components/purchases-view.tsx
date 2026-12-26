"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { CustomSelect } from "@/components/ui/custom-select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { formatLocalDateTime } from "@/lib/date-utils";
import { ROUTES } from "@/lib/routes";
import { usePurchasesHandlers } from "../handlers/use-purchases-handlers";
import { PoCreateDialog } from "./po-create-dialog";
import { PoReceiveDialog } from "./po-receive-dialog";
import { PoDetailDialog } from "./po-detail-dialog";
import type { ProductItem } from "@/features/products/types";
import type { PosStoreLocation } from "@/features/pos/types";
import type { PoStatusFilter, PurchaseOrderRecord, PurchasesViewState, SupplierRecord } from "../types";

const STATUS_TABS: Array<{ value: PoStatusFilter; label: string }> = [
  { value: "ALL", label: "All POs" },
  { value: "ORDERED", label: "Ordered" },
  { value: "PARTIAL_RECEIVED", label: "Partial" },
  { value: "RECEIVED", label: "Received" },
  { value: "CANCELLED", label: "Cancelled" },
];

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
  const [state, setState] = React.useState<PurchasesViewState>({
    orders: initialOrders, search: "", statusFilter: "ALL", supplierFilter: "ALL",
    isCreateOpen: false, detailOrder: null, receiveTarget: null, printOrder: null, cancelTarget: null,
  });

  const { handleCreatePo, handleReceivePo, handleConfirmCancelPo } = usePurchasesHandlers(state, setState);

  const filtered = state.orders.filter((o) => {
    if (state.statusFilter !== "ALL" && o.status !== state.statusFilter) return false;
    if (state.supplierFilter !== "ALL" && o.supplierId !== state.supplierFilter) return false;
    const q = state.search.trim().toLowerCase();
    return !q || o.poNumber.toLowerCase().includes(q) || o.supplierName.toLowerCase().includes(q);
  });

  const columns: Array<DataTableColumn<PurchaseOrderRecord>> = [
    {
      key: "po",
      header: "PO #",
      render: (o) => (
        <Button type="button" variant="link" size="sm" className="h-auto p-0 font-mono font-bold text-primary" onClick={() => setState((p) => ({ ...p, detailOrder: o }))}>
          {o.poNumber}
        </Button>
      ),
    },
    { key: "sup", header: "Supplier", render: (o) => <span className="font-semibold text-xs">{o.supplierName}</span> },
    { key: "loc", header: "Receiving Store", render: (o) => <span className="text-xs text-muted-foreground">{o.storeName}</span> },
    { key: "date", header: "Date", render: (o) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(o.createdAt)}</span> },
    { key: "status", header: "Status", render: (o) => <Badge variant={o.status === "RECEIVED" ? "secondary" : "outline"} className="text-[10px] font-mono">{o.status}</Badge> },
    { key: "total", header: "Total / Due", align: "right", render: (o) => <span className="font-mono font-semibold text-xs">{currencySymbol} {Number(o.total).toFixed(2)}</span> },
    {
      key: "act",
      header: "Actions",
      align: "right",
      render: (o) => (
        <div className="inline-flex items-center gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={() => setState((p) => ({ ...p, detailOrder: o }))}>View</Button>
          {o.status !== "RECEIVED" && o.status !== "CANCELLED" && (
            <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, receiveTarget: o }))}>Receive</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <PageBackButton href={ROUTES.DASHBOARD} label="Back" />
          <div>
            <h1 className="text-sm font-bold flex items-center gap-1.5"><GoogleIcon name="inventory" className="text-primary text-base" />Purchase Orders ({filtered.length})</h1>
            <p className="text-[11px] text-muted-foreground">Order inventory from suppliers and receive shipments into store stock.</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.SUPPLIERS)}><GoogleIcon name="factory" className="text-sm" /><span>Suppliers</span></Button>
          <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, isCreateOpen: true }))}><GoogleIcon name="add" className="text-sm" /><span>New PO</span></Button>
        </div>
      </div>

      <Card className="p-2.5 bg-card border-border rounded-md space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-border/60 pb-2">
          {STATUS_TABS.map((tab) => (
            <Button key={tab.value} type="button" size="sm" variant={state.statusFilter === tab.value ? "default" : "ghost"} onClick={() => setState((p) => ({ ...p, statusFilter: tab.value }))}>
              {tab.label}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="w-full sm:w-72"><AppSearchBar value={state.search} onChange={(v) => setState((p) => ({ ...p, search: v }))} placeholder="Search PO # or supplier..." /></div>
          <div className="w-48">
            <CustomSelect value={state.supplierFilter} options={[{ value: "ALL", label: "All Suppliers" }, ...suppliers.map((s) => ({ value: s.id, label: s.name }))]} onChange={(v) => setState((p) => ({ ...p, supplierFilter: v }))} />
          </div>
        </div>
        <DataTable columns={columns} data={filtered} keyExtractor={(o) => o.id} emptyState={{ icon: "inventory", title: "No purchase orders match" }} />
      </Card>

      <PoCreateDialog isOpen={state.isCreateOpen} suppliers={suppliers} products={products} locations={locations} currencySymbol={currencySymbol} onClose={() => setState((p) => ({ ...p, isCreateOpen: false }))} onCreate={handleCreatePo} />
      <PoReceiveDialog order={state.receiveTarget} currencySymbol={currencySymbol} onClose={() => setState((p) => ({ ...p, receiveTarget: null }))} onReceive={handleReceivePo} />
      <PoDetailDialog order={state.detailOrder} currencySymbol={currencySymbol} onClose={() => setState((p) => ({ ...p, detailOrder: null }))} onReceive={(o) => setState((p) => ({ ...p, receiveTarget: o }))} onCancelPo={(o) => setState((p) => ({ ...p, cancelTarget: o }))} />

      <Dialog open={Boolean(state.cancelTarget)} onOpenChange={(o) => !o && setState((p) => ({ ...p, cancelTarget: null }))}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Cancel {state.cancelTarget?.poNumber}?</DialogTitle><DialogDescription>This marks the unreceived Purchase Order as CANCELLED.</DialogDescription></DialogHeader>
          <DialogFooter><Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, cancelTarget: null }))}>Keep PO</Button><Button type="button" variant="destructive" size="sm" onClick={() => void handleConfirmCancelPo()}>Cancel PO</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
