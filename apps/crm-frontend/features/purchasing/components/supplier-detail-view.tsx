"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { apiClient } from "@/lib/api-client";
import { formatLocalDateTime } from "@/lib/date-utils";
import { ROUTES } from "@/lib/routes";
import { fetchSupplierDetailAction, recordSupplierPaymentAction } from "../actions";
import { SupplierPaymentDialog } from "./supplier-payment-dialog";
import type { PosPaymentMethod } from "@/features/pos/types";
import type { PurchaseOrderRecord, SupplierDetailPayload, SupplierLedgerEntry } from "../types";

export interface SupplierDetailViewProps {
  initialDetail: SupplierDetailPayload;
  currencySymbol: string;
  paymentMethods: PosPaymentMethod[];
}

export function SupplierDetailView({ initialDetail, currencySymbol, paymentMethods }: SupplierDetailViewProps) {
  const router = useRouter();
  const [state, setState] = React.useState<{ detail: SupplierDetailPayload; isPayOpen: boolean }>({
    detail: initialDetail,
    isPayOpen: false,
  });

  const reload = async () => {
    const res = await fetchSupplierDetailAction(state.detail.supplier.id);
    if (res.success && res.data) setState((p) => ({ ...p, detail: res.data! }));
  };

  const handlePay = async (payload: { amount: number; paymentMethod: string; notes?: string; purchaseOrderId?: string }) => {
    const res = await apiClient.execute(
      () =>
        recordSupplierPaymentAction(
          state.detail.supplier.id,
          payload.amount,
          payload.paymentMethod,
          payload.notes,
          payload.purchaseOrderId
        ),
      { loadingMessage: "Recording payment...", successMessage: "Payment recorded" }
    );
    if (res.success) {
      setState((p) => ({ ...p, isPayOpen: false }));
      await reload();
    }
  };

  const { supplier, purchaseOrders, ledger } = state.detail;
  const totalOrdered = purchaseOrders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const poColumns: Array<DataTableColumn<PurchaseOrderRecord>> = [
    { key: "po", header: "PO #", render: (o) => <span className="font-mono font-bold text-primary">{o.poNumber}</span> },
    { key: "store", header: "Store", render: (o) => <span className="text-xs text-muted-foreground">{o.storeName}</span> },
    { key: "status", header: "Status", render: (o) => <Badge variant={o.status === "RECEIVED" ? "secondary" : "outline"} className="text-[10px] font-mono">{o.status}</Badge> },
    { key: "total", header: "Total", align: "right", render: (o) => <span className="font-mono text-xs">{currencySymbol} {Number(o.total).toFixed(2)}</span> },
    { key: "due", header: "Balance Due", align: "right", render: (o) => <span className="font-mono text-xs font-semibold">{currencySymbol} {Number(o.balanceDue).toFixed(2)}</span> },
    { key: "date", header: "Date", render: (o) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(o.createdAt)}</span> },
  ];

  const ledgerColumns: Array<DataTableColumn<SupplierLedgerEntry>> = [
    { key: "date", header: "Date", render: (l) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(l.createdAt)}</span> },
    { key: "type", header: "Type", render: (l) => <Badge variant={l.transactionType === "PAYMENT" ? "secondary" : "outline"} className="text-[10px] font-mono">{l.transactionType}</Badge> },
    { key: "ref", header: "Reference / Notes", render: (l) => <span className="text-xs">{l.poNumber ? `${l.poNumber} • ` : ""}{l.notes || "—"}</span> },
    { key: "method", header: "Method", render: (l) => <span className="font-mono text-[11px]">{l.paymentMethod || "—"}</span> },
    { key: "amount", header: "Amount", align: "right", render: (l) => <span className="font-mono text-xs font-semibold">{l.transactionType === "PAYMENT" ? "-" : "+"}{currencySymbol} {Number(l.amount).toFixed(2)}</span> },
    { key: "bal", header: "Running Payable", align: "right", render: (l) => <span className="font-mono text-xs font-bold">{currencySymbol} {Number(l.runningPayable).toFixed(2)}</span> },
  ];

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <PageBackButton href={ROUTES.SUPPLIERS} label="Suppliers" />
          <div>
            <h1 className="text-sm font-bold flex items-center gap-1.5">
              <GoogleIcon name="factory" className="text-primary text-base" />
              {supplier.name}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              {[supplier.company, supplier.phone, supplier.email, supplier.taxNumber].filter(Boolean).join(" • ") || "Vendor Ledger & Purchase History"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.PURCHASES)}>
            <GoogleIcon name="inventory" className="text-sm" /><span>Purchase Orders</span>
          </Button>
          <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, isPayOpen: true }))}>
            <GoogleIcon name="payments" className="text-sm" /><span>Record Payment</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <Card className="p-3 bg-card border-border rounded-md">
          <p className="text-[11px] text-muted-foreground">Current Payable Due</p>
          <p className="text-base font-bold font-mono text-destructive">{currencySymbol} {Number(supplier.currentPayable).toFixed(2)}</p>
        </Card>
        <Card className="p-3 bg-card border-border rounded-md">
          <p className="text-[11px] text-muted-foreground">Total Ordered Volume</p>
          <p className="text-base font-bold font-mono">{currencySymbol} {totalOrdered.toFixed(2)}</p>
        </Card>
        <Card className="p-3 bg-card border-border rounded-md">
          <p className="text-[11px] text-muted-foreground">Purchase Orders</p>
          <p className="text-base font-bold font-mono">{purchaseOrders.length}</p>
        </Card>
      </div>

      <Card className="p-2.5 bg-card border-border rounded-md space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Supplier Ledger ({ledger.length})</h2>
        <DataTable columns={ledgerColumns} data={ledger} keyExtractor={(l) => l.id} emptyState={{ icon: "receipt_long", title: "No ledger transactions yet" }} />
      </Card>

      <Card className="p-2.5 bg-card border-border rounded-md space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Purchase Orders ({purchaseOrders.length})</h2>
        <DataTable columns={poColumns} data={purchaseOrders} keyExtractor={(o) => o.id} emptyState={{ icon: "inventory", title: "No purchase orders for this supplier" }} />
      </Card>

      <SupplierPaymentDialog
        supplier={state.isPayOpen ? supplier : null}
        currencySymbol={currencySymbol}
        paymentMethods={paymentMethods}
        unpaidOrders={purchaseOrders}
        onClose={() => setState((p) => ({ ...p, isPayOpen: false }))}
        onSubmit={handlePay}
      />
    </div>
  );
}
