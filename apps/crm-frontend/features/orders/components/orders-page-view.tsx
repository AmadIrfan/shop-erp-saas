"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { PageBackButton } from "@/components/page-back-button";
import { PosReceiptDialog } from "@/features/pos/components/pos-receipt-dialog";
import { fetchOrdersAction } from "@/features/pos/actions";
import { formatLocalDateTime } from "@/lib/date-utils";
import { ROUTES } from "@/lib/routes";
import { useInvoiceDetailHandlers } from "../handlers/use-invoice-detail-handlers";
import type { PosOrderRecord, PosStoreInfo } from "@/features/pos/types";

interface OrdersViewState {
  orders: PosOrderRecord[];
  statusFilter: string;
  search: string;
  receiptOrder: PosOrderRecord | null;
}

const ORDER_STATUS_OPTIONS = [
  { value: "COMPLETED", label: "Completed" },
  { value: "PENDING_PAYMENT", label: "Pay on Delivery" },
  { value: "HOLD", label: "Draft / Hold" },
  { value: "VOID", label: "Void" },
];

export function OrdersPageView({ initialOrders, store }: { initialOrders: PosOrderRecord[]; store: PosStoreInfo | null }) {
  const router = useRouter();
  const [state, setState] = React.useState<OrdersViewState>({ orders: initialOrders, statusFilter: "", search: "", receiptOrder: null });
  const { handleVoidOrder } = useInvoiceDetailHandlers();
  const sym = store?.currencySymbol || "Rs";

  const refresh = async () => {
    const res = await fetchOrdersAction("ALL");
    if (res.success && res.data) setState((p) => ({ ...p, orders: res.data! }));
  };

  const filtered = React.useMemo(() => {
    const q = state.search.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (state.statusFilter && o.status !== state.statusFilter) return false;
      if (!q) return true;
      return o.orderNumber.toLowerCase().includes(q) || (o.cashierName || "").toLowerCase().includes(q) || o.paymentMethod.toLowerCase().includes(q);
    });
  }, [state.orders, state.statusFilter, state.search]);

  const columns: Array<DataTableColumn<PosOrderRecord>> = [
    {
      key: "orderNumber",
      header: "Invoice #",
      render: (o) => (
        <Button type="button" variant="ghost" size="sm" onClick={() => router.push(ROUTES.ORDER_DETAILS(o.id))} className="h-auto p-0 font-mono font-bold text-primary">
          {o.orderNumber}
        </Button>
      ),
    },
    { key: "date", header: "Date & Time", render: (o) => <span className="text-muted-foreground whitespace-nowrap">{formatLocalDateTime(o.createdAt)}</span> },
    { key: "store", header: "Store", render: (o) => o.storeName.replace(/Godown/gi, "Warehouse") },
    { key: "cashier", header: "Cashier", render: (o) => o.cashierName || "Staff" },
    { key: "items", header: "Items", align: "right", render: (o) => <span className="font-mono">{o.items.length}</span> },
    { key: "payment", header: "Payment", render: (o) => <Badge variant="outline" className="text-[10px] font-mono">{o.paymentMethod}</Badge> },
    { key: "total", header: "Total", align: "right", render: (o) => <span className="font-mono font-bold">{sym} {Number(o.total).toFixed(2)}</span> },
    { key: "fulfillment", header: "Fulfillment", render: (o) => <Badge variant="outline" className="text-[10px]">{o.fulfillmentStatus || "TO_COLLECT"}</Badge> },
    {
      key: "status",
      header: "Status",
      headerFilter: { value: state.statusFilter, options: ORDER_STATUS_OPTIONS, onChange: (v) => setState((p) => ({ ...p, statusFilter: v })) },
      render: (o) => <Badge variant={o.status === "VOID" ? "destructive" : o.status === "HOLD" || o.status === "PENDING_PAYMENT" ? "outline" : "secondary"} className="text-[10px]">{o.status}</Badge>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (o) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon"><GoogleIcon name="more_vert" className="text-base" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(ROUTES.ORDER_DETAILS(o.id))} className="gap-2 cursor-pointer"><GoogleIcon name="open_in_new" className="text-sm text-primary" /><span>Full Invoice View</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => setState((p) => ({ ...p, receiptOrder: o }))} className="gap-2 cursor-pointer"><GoogleIcon name="receipt_long" className="text-sm text-primary" /><span>View / Print Receipt</span></DropdownMenuItem>
            {o.status !== "VOID" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void handleVoidOrder(o.id, refresh)} className="gap-2 cursor-pointer text-destructive focus:text-destructive">
                  <GoogleIcon name="cancel" className="text-sm" /><span>Void Order &amp; Restore Stock</span>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2.5">
        <div className="flex items-center gap-3">
          <PageBackButton href={ROUTES.DASHBOARD} label="Dashboard" />
          <div>
            <h1 className="text-base font-bold text-foreground flex items-center gap-2"><GoogleIcon name="receipt_long" className="text-primary text-lg" />Orders &amp; Invoices ({filtered.length})</h1>
            <p className="text-xs text-muted-foreground">View completed receipts, held drafts, and void orders with automatic stock restoration.</p>
          </div>
        </div>
        <Button type="button" size="sm" onClick={() => router.push(ROUTES.POS)}><GoogleIcon name="point_of_sale" className="text-sm" /><span>Open POS (F1)</span></Button>
      </div>

      <Card className="p-2.5 bg-card border-border rounded-md flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {["", ...ORDER_STATUS_OPTIONS.map((o) => o.value)].map((s) => (
            <Button key={s || "ALL"} type="button" variant={state.statusFilter === s ? "default" : "ghost"} size="sm" onClick={() => setState((p) => ({ ...p, statusFilter: s }))}>
              {s || "ALL"}
            </Button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <AppSearchBar value={state.search} onChange={(val) => setState((p) => ({ ...p, search: val }))} placeholder="Search invoice #, cashier..." />
        </div>
      </Card>

      <Card className="bg-card border-border rounded-md overflow-hidden">
        <DataTable columns={columns} data={filtered} keyExtractor={(o) => o.id} emptyState={{ icon: "receipt_long", title: "No orders found" }} />
      </Card>

      <PosReceiptDialog order={state.receiptOrder} store={store} onClose={() => setState((p) => ({ ...p, receiptOrder: null }))} />
    </div>
  );
}
