"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import { useSuppliersHandlers } from "../handlers/use-suppliers-handlers";
import { SupplierFormDialog } from "./supplier-form-dialog";
import { SupplierPaymentDialog } from "./supplier-payment-dialog";
import type { PosPaymentMethod } from "@/features/pos/types";
import type { SupplierRecord, SuppliersViewState } from "../types";

export interface SuppliersViewProps {
  initialSuppliers: SupplierRecord[];
  currencySymbol: string;
  paymentMethods: PosPaymentMethod[];
}

export function SuppliersView({ initialSuppliers, currencySymbol, paymentMethods }: SuppliersViewProps) {
  const router = useRouter();
  const [state, setState] = React.useState<SuppliersViewState>({
    suppliers: initialSuppliers,
    search: "",
    isFormOpen: false,
    editing: null,
    payTarget: null,
    disableTarget: null,
  });

  const { handleSave, handlePay, handleConfirmDisable } = useSuppliersHandlers(state, setState);

  const filtered = state.suppliers.filter((s) => {
    const q = state.search.trim().toLowerCase();
    return (
      !q ||
      s.name.toLowerCase().includes(q) ||
      (s.company || "").toLowerCase().includes(q) ||
      (s.phone || "").toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q)
    );
  });

  const totalPayable = state.suppliers.reduce((sum, s) => sum + (Number(s.currentPayable) || 0), 0);

  const columns: Array<DataTableColumn<SupplierRecord>> = [
    {
      key: "name",
      header: "Supplier",
      render: (s) => (
        <Button type="button" variant="link" size="sm" className="h-auto p-0 text-left justify-start" onClick={() => router.push(ROUTES.SUPPLIER_DETAILS(s.id))}>
          <div>
            <p className="font-semibold text-xs text-primary">{s.name}</p>
            {s.company && <p className="text-[10px] text-muted-foreground">{s.company}</p>}
          </div>
        </Button>
      ),
    },
    { key: "phone", header: "Contact & Tax #", render: (s) => <span className="font-mono text-[11px]">{s.phone || "—"}{s.taxNumber ? ` • ${s.taxNumber}` : ""}</span> },
    { key: "address", header: "Address", render: (s) => <span className="text-xs text-muted-foreground truncate max-w-[200px] block">{s.address || "—"}</span> },
    { key: "payable", header: "Payable Due", align: "right", render: (s) => <Badge variant={Number(s.currentPayable) > 0 ? "destructive" : "secondary"} className="font-mono text-[10px]">{currencySymbol} {Number(s.currentPayable).toFixed(2)}</Badge> },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (s) => (
        <div className="inline-flex items-center gap-1">
          {Number(s.currentPayable) > 0 && (
            <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, payTarget: s }))}>Pay</Button>
          )}
          <Button type="button" variant="ghost" size="sm" title="View Ledger" onClick={() => router.push(ROUTES.SUPPLIER_DETAILS(s.id))}>
            <GoogleIcon name="receipt_long" className="text-sm" />
          </Button>
          <Button type="button" variant="ghost" size="sm" title="Edit Supplier" onClick={() => setState((p) => ({ ...p, isFormOpen: true, editing: s }))}>
            <GoogleIcon name="edit" className="text-sm" />
          </Button>
          <Button type="button" variant="ghost" size="sm" title="Disable Supplier" onClick={() => setState((p) => ({ ...p, disableTarget: s }))}>
            <GoogleIcon name="delete_outline" className="text-sm text-destructive" />
          </Button>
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
            <h1 className="text-sm font-bold flex items-center gap-1.5">
              <GoogleIcon name="factory" className="text-primary text-base" />
              Suppliers &amp; Vendors ({filtered.length})
            </h1>
            <p className="text-[11px] text-muted-foreground">Manage vendor contacts, payables ({currencySymbol} {totalPayable.toFixed(2)}), and ledgers.</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.PURCHASES)}>
            <GoogleIcon name="inventory" className="text-sm" /><span>Purchase Orders</span>
          </Button>
          <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, isFormOpen: true, editing: null }))}>
            <GoogleIcon name="add" className="text-sm" /><span>Add Supplier</span>
          </Button>
        </div>
      </div>

      <Card className="p-2.5 bg-card border-border rounded-md space-y-2">
        <div className="w-full sm:w-72">
          <AppSearchBar value={state.search} onChange={(v) => setState((p) => ({ ...p, search: v }))} placeholder="Search supplier, company, phone..." />
        </div>
        <DataTable columns={columns} data={filtered} keyExtractor={(s) => s.id} emptyState={{ icon: "factory", title: "No suppliers added yet" }} />
      </Card>

      <SupplierFormDialog
        isOpen={state.isFormOpen}
        editing={state.editing}
        onClose={() => setState((p) => ({ ...p, isFormOpen: false, editing: null }))}
        onSave={handleSave}
      />

      <SupplierPaymentDialog
        supplier={state.payTarget}
        currencySymbol={currencySymbol}
        paymentMethods={paymentMethods}
        onClose={() => setState((p) => ({ ...p, payTarget: null }))}
        onSubmit={handlePay}
      />

      <Dialog open={Boolean(state.disableTarget)} onOpenChange={(o) => !o && setState((p) => ({ ...p, disableTarget: null }))}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Disable Supplier?</DialogTitle>
            <DialogDescription>Disable <strong>{state.disableTarget?.name}</strong>? Historical purchase orders and ledger entries are preserved.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, disableTarget: null }))}>Cancel</Button>
            <Button type="button" variant="destructive" size="sm" onClick={() => void handleConfirmDisable()}>Disable</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
