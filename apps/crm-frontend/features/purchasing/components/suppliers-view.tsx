"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { LabeledField } from "@/components/ui/labeled-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { fetchSuppliersAction, recordSupplierPaymentAction, saveSupplierAction } from "../actions";
import type { SupplierRecord } from "../types";

export function SuppliersView({ initialSuppliers, currencySymbol }: { initialSuppliers: SupplierRecord[]; currencySymbol: string }) {
  const router = useRouter();
  const [state, setState] = React.useState<{
    suppliers: SupplierRecord[]; search: string; isFormOpen: boolean; editing: SupplierRecord | null;
    name: string; company: string; phone: string; taxNumber: string; address: string;
    payTarget: SupplierRecord | null; payAmount: string; payMethod: string; payNotes: string;
  }>({
    suppliers: initialSuppliers, search: "", isFormOpen: false, editing: null,
    name: "", company: "", phone: "", taxNumber: "", address: "",
    payTarget: null, payAmount: "", payMethod: "CASH", payNotes: "",
  });

  const reload = async () => {
    const res = await fetchSuppliersAction();
    if (res.success && res.data) setState((p) => ({ ...p, suppliers: res.data! }));
  };

  const filtered = state.suppliers.filter((s) => {
    const q = state.search.trim().toLowerCase();
    return !q || s.name.toLowerCase().includes(q) || (s.company || "").toLowerCase().includes(q) || (s.phone || "").toLowerCase().includes(q);
  });

  const columns: Array<DataTableColumn<SupplierRecord>> = [
    { key: "name", header: "Supplier", render: (s) => <div><p className="font-semibold text-xs">{s.name}</p>{s.company && <p className="text-[10px] text-muted-foreground">{s.company}</p>}</div> },
    { key: "phone", header: "Phone & Tax #", render: (s) => <span className="font-mono text-[11px]">{s.phone || "—"}{s.taxNumber ? ` • ${s.taxNumber}` : ""}</span> },
    { key: "address", header: "Address", render: (s) => <span className="text-xs text-muted-foreground truncate max-w-[200px] block">{s.address || "—"}</span> },
    { key: "payable", header: "Payable Due", align: "right", render: (s) => <Badge variant={Number(s.currentPayable) > 0 ? "destructive" : "secondary"} className="font-mono text-[10px]">{currencySymbol} {Number(s.currentPayable).toFixed(2)}</Badge> },
    { key: "actions", header: "Actions", align: "right", render: (s) => (
      <div className="inline-flex items-center gap-1">
        {Number(s.currentPayable) > 0 && <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, payTarget: s, payAmount: s.currentPayable }))}>Pay</Button>}
        <Button type="button" variant="ghost" size="sm" onClick={() => setState((p) => ({ ...p, isFormOpen: true, editing: s, name: s.name, company: s.company || "", phone: s.phone || "", taxNumber: s.taxNumber || "", address: s.address || "" }))}><GoogleIcon name="edit" className="text-sm" /></Button>
      </div>
    ) },
  ];

  const handleSave = async () => {
    const res = await apiClient.execute(() => saveSupplierAction({ id: state.editing?.id, name: state.name, company: state.company, phone: state.phone, taxNumber: state.taxNumber, address: state.address }), { loadingMessage: "Saving supplier...", successMessage: "Supplier saved" });
    if (res.success) { setState((p) => ({ ...p, isFormOpen: false, editing: null })); await reload(); }
  };

  const handlePay = async () => {
    if (!state.payTarget) return;
    const res = await apiClient.execute(() => recordSupplierPaymentAction(state.payTarget!.id, Number(state.payAmount) || 0, state.payMethod, state.payNotes), { loadingMessage: "Recording payment...", successMessage: "Payment recorded" });
    if (res.success) { setState((p) => ({ ...p, payTarget: null })); await reload(); }
  };

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2.5">
        <div className="flex items-center gap-2.5"><PageBackButton href={ROUTES.DASHBOARD} label="Back" /><div><h1 className="text-sm font-bold flex items-center gap-1.5"><GoogleIcon name="factory" className="text-primary text-base" />Suppliers &amp; Vendors ({filtered.length})</h1><p className="text-[11px] text-muted-foreground">Manage vendor contacts, payables, and purchase orders.</p></div></div>
        <div className="flex items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.PURCHASES)}><GoogleIcon name="inventory" className="text-sm" /><span>Purchase Orders</span></Button>
          <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, isFormOpen: true, editing: null, name: "", company: "", phone: "", taxNumber: "", address: "" }))}><GoogleIcon name="add" className="text-sm" /><span>Add Supplier</span></Button>
        </div>
      </div>
      <Card className="p-2.5 bg-card border-border rounded-md space-y-2">
        <div className="w-full sm:w-72"><AppSearchBar value={state.search} onChange={(v) => setState((p) => ({ ...p, search: v }))} placeholder="Search supplier, company, phone..." /></div>
        <DataTable columns={columns} data={filtered} keyExtractor={(s) => s.id} emptyState={{ icon: "factory", title: "No suppliers added yet" }} />
      </Card>
      <Dialog open={state.isFormOpen} onOpenChange={(o) => !o && setState((p) => ({ ...p, isFormOpen: false }))}>
        <DialogContent className="max-w-md"><DialogHeader><DialogTitle>{state.editing ? "Edit Supplier" : "Add Supplier"}</DialogTitle></DialogHeader>
          <div className="space-y-2.5">
            <LabeledField label="Supplier Name" required><Input value={state.name} onChange={(e) => setState((p) => ({ ...p, name: e.target.value }))} className="h-8 text-xs" /></LabeledField>
            <LabeledField label="Company" optional><Input value={state.company} onChange={(e) => setState((p) => ({ ...p, company: e.target.value }))} className="h-8 text-xs" /></LabeledField>
            <div className="grid grid-cols-2 gap-2">
              <LabeledField label="Phone" optional><Input value={state.phone} onChange={(e) => setState((p) => ({ ...p, phone: e.target.value }))} className="h-8 text-xs" /></LabeledField>
              <LabeledField label="Tax / NTN #" optional><Input value={state.taxNumber} onChange={(e) => setState((p) => ({ ...p, taxNumber: e.target.value }))} className="h-8 text-xs" /></LabeledField>
            </div>
            <LabeledField label="Address" optional><Input value={state.address} onChange={(e) => setState((p) => ({ ...p, address: e.target.value }))} className="h-8 text-xs" /></LabeledField>
          </div>
          <DialogFooter><Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isFormOpen: false }))}>Cancel</Button><Button type="button" size="sm" disabled={!state.name.trim()} onClick={() => void handleSave()}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(state.payTarget)} onOpenChange={(o) => !o && setState((p) => ({ ...p, payTarget: null }))}>
        <DialogContent className="max-w-sm"><DialogHeader><DialogTitle>Pay {state.payTarget?.name}</DialogTitle></DialogHeader>
          <div className="space-y-2.5">
            <LabeledField label={`Amount (${currencySymbol})`} required><Input type="number" value={state.payAmount} onChange={(e) => setState((p) => ({ ...p, payAmount: e.target.value }))} className="h-8 text-xs font-mono" /></LabeledField>
            <LabeledField label="Notes" optional><Input value={state.payNotes} onChange={(e) => setState((p) => ({ ...p, payNotes: e.target.value }))} className="h-8 text-xs" /></LabeledField>
          </div>
          <DialogFooter><Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, payTarget: null }))}>Cancel</Button><Button type="button" size="sm" onClick={() => void handlePay()}>Record Payment</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
