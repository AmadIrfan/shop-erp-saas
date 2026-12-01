"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SearchInput } from "@/components/ui/search-input";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { PageBackButton } from "@/components/page-back-button";
import { PosReceiptDialog } from "@/features/pos/components/pos-receipt-dialog";
import { fetchOrdersAction, voidPosOrderAction } from "@/features/pos/actions";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import type { PosOrderRecord, PosStoreInfo } from "@/features/pos/types";

interface OrdersViewState {
  orders: PosOrderRecord[];
  statusFilter: string;
  search: string;
  receiptOrder: PosOrderRecord | null;
}

const STATUS_TABS = ["ALL", "COMPLETED", "HOLD", "VOID"];

export function OrdersPageView({
  initialOrders,
  store,
}: {
  initialOrders: PosOrderRecord[];
  store: PosStoreInfo | null;
}) {
  const router = useRouter();
  const [state, setState] = React.useState<OrdersViewState>({
    orders: initialOrders,
    statusFilter: "ALL",
    search: "",
    receiptOrder: null,
  });

  const refresh = async () => {
    const res = await fetchOrdersAction("ALL");
    if (res.success && res.data) setState((p) => ({ ...p, orders: res.data! }));
  };

  const filtered = React.useMemo(() => {
    const q = state.search.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (state.statusFilter !== "ALL" && o.status !== state.statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        (o.cashierName && o.cashierName.toLowerCase().includes(q)) ||
        o.storeName.toLowerCase().includes(q)
      );
    });
  }, [state.orders, state.statusFilter, state.search]);

  const sym = store?.currencySymbol || "Rs";

  return (
    <div className="max-w-7xl mx-auto w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-md px-4 py-3">
        <div className="flex items-center gap-3">
          <PageBackButton href={ROUTES.DASHBOARD} label="Dashboard" />
          <div>
            <h1 className="text-base font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="receipt_long" className="text-primary text-lg" />
              Orders &amp; POS Invoices
            </h1>
            <p className="text-xs text-muted-foreground">
              Completed bills, held carts, split payments, and void/stock-restore audit trail.
            </p>
          </div>
        </div>
        <Button type="button" size="sm" onClick={() => router.push(ROUTES.POS)}>
          <GoogleIcon name="point_of_sale" className="text-sm" />
          <span>New POS Sale (F1)</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md p-2.5">
        <div className="flex flex-wrap items-center gap-1">
          {STATUS_TABS.map((s) => (
            <Button key={s} type="button" variant={state.statusFilter === s ? "default" : "ghost"} size="sm" onClick={() => setState((p) => ({ ...p, statusFilter: s }))}>
              {s}
            </Button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <SearchInput value={state.search} onChange={(val) => setState((p) => ({ ...p, search: val }))} placeholder="Search invoice # or cashier..." />
        </div>
      </div>

      <Card className="border-border bg-card rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="h-9 hover:bg-transparent">
              <TableHead className="text-xs font-bold">Invoice #</TableHead>
              <TableHead className="text-xs font-bold">Date</TableHead>
              <TableHead className="text-xs font-bold">Store</TableHead>
              <TableHead className="text-xs font-bold">Cashier</TableHead>
              <TableHead className="text-right text-xs font-bold">Items</TableHead>
              <TableHead className="text-xs font-bold">Payment</TableHead>
              <TableHead className="text-right text-xs font-bold">Total</TableHead>
              <TableHead className="text-xs font-bold">Fulfillment</TableHead>
              <TableHead className="text-xs font-bold">Status</TableHead>
              <TableHead className="w-12 text-right text-xs font-bold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <tr><td colSpan={10} className="py-10 text-center text-xs text-muted-foreground">No orders found.</td></tr>
            ) : (
              filtered.map((o) => (
                <TableRow key={o.id} className="h-10 hover:bg-muted/30">
                  <TableCell className="py-1.5 font-mono text-xs font-bold text-primary whitespace-nowrap">{o.orderNumber}</TableCell>
                  <TableCell className="py-1.5 text-xs text-muted-foreground whitespace-nowrap">{new Date(o.createdAt).toLocaleString()}</TableCell>
                  <TableCell className="py-1.5 text-xs whitespace-nowrap">{o.storeName.replace(/Godown/gi, "Store")}</TableCell>
                  <TableCell className="py-1.5 text-xs whitespace-nowrap">{o.cashierName || "Staff"}</TableCell>
                  <TableCell className="py-1.5 text-right font-mono text-xs">{o.items.length}</TableCell>
                  <TableCell className="py-1.5"><Badge variant="outline" className="text-[10px] font-mono">{o.paymentMethod}</Badge></TableCell>
                  <TableCell className="py-1.5 text-right font-mono text-xs font-bold">{sym} {Number(o.total).toFixed(2)}</TableCell>
                  <TableCell className="py-1.5"><Badge variant="outline" className="text-[10px]">{o.fulfillmentStatus || "TO_COLLECT"}</Badge></TableCell>
                  <TableCell className="py-1.5">
                    <Badge variant={o.status === "VOID" ? "destructive" : o.status === "HOLD" || o.status === "PENDING_PAYMENT" ? "outline" : "secondary"} className="text-[10px]">{o.status}</Badge>
                  </TableCell>
                  <TableCell className="py-1.5 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button type="button" variant="ghost" size="icon"><GoogleIcon name="more_vert" className="text-base" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setState((p) => ({ ...p, receiptOrder: o }))} className="gap-2 cursor-pointer">
                          <GoogleIcon name="receipt_long" className="text-sm text-primary" /><span>View / Print Receipt</span>
                        </DropdownMenuItem>
                        {o.status !== "VOID" && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={async () => {
                                const res = await apiClient.execute(() => voidPosOrderAction(o.id, "Voided from Orders"), {
                                  loadingMessage: "Voiding order...",
                                  successMessage: "Order voided and stock restored",
                                });
                                if (res.success) await refresh();
                              }}
                              className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                            >
                              <GoogleIcon name="delete" className="text-sm" /><span>Void &amp; Restore Stock</span>
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <PosReceiptDialog order={state.receiptOrder} store={store} onClose={() => setState((p) => ({ ...p, receiptOrder: null }))} />
    </div>
  );
}
