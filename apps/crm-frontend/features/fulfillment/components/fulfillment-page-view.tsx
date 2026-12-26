"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { AppTourOverlay, TourTriggerButton, useAppTour } from "@/features/tour";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import {
  collectOrderPaymentAction,
  fetchOrdersAction,
  toggleOrderItemCollectedAction,
  updateOrderFulfillmentStatusAction,
} from "@/features/pos/actions";
import { FulfillmentOrderRow } from "./fulfillment-order-row";
import { FulfillmentHistoryDialog } from "./fulfillment-history-dialog";
import type { PosOrderRecord, PosPaymentMethod, PosStoreInfo } from "@/features/pos/types";

type StageKey = "ALL_ACTIVE" | "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED" | "ARCHIVED";

interface FulfillmentState {
  orders: PosOrderRecord[];
  activeStage: StageKey;
  search: string;
  paymentFilter: string;
  customerFilter: string;
  expandedIds: Record<string, boolean>;
  historyOrder: PosOrderRecord | null;
}

const STAGES: Array<{ key: StageKey; label: string }> = [
  { key: "ALL_ACTIVE", label: "All Active" },
  { key: "TO_COLLECT", label: "To Collect" },
  { key: "COLLECTING", label: "Collecting" },
  { key: "READY_TO_DELIVER", label: "Ready to Deliver" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "ARCHIVED", label: "Archived" },
];

export function FulfillmentPageView({
  initialOrders,
  paymentMethods,
  store,
}: {
  initialOrders: PosOrderRecord[];
  paymentMethods: PosPaymentMethod[];
  store: PosStoreInfo | null;
}) {
  const router = useRouter();
  const tour = useAppTour("fulfillment");
  const [state, setState] = React.useState<FulfillmentState>({
    orders: initialOrders.filter((o) => o.status !== "HOLD" && o.status !== "VOID"),
    activeStage: "ALL_ACTIVE",
    search: "",
    paymentFilter: "ALL",
    customerFilter: "ALL",
    expandedIds: {},
    historyOrder: null,
  });

  const refresh = async () => {
    const res = await fetchOrdersAction("ALL");
    if (res.success && res.data) {
      setState((p) => ({ ...p, orders: res.data!.filter((o) => o.status !== "HOLD" && o.status !== "VOID") }));
    }
  };

  const visibleOrders = React.useMemo(() => {
    const q = state.search.trim().toLowerCase();
    return state.orders.filter((o) => {
      const st = o.fulfillmentStatus || "TO_COLLECT";
      if (state.activeStage === "ALL_ACTIVE") {
        if (st === "ARCHIVED") return false;
      } else if (st !== state.activeStage) {
        return false;
      }
      const isPaid = o.paymentStatus === "PAID" || o.status === "COMPLETED";
      if (state.paymentFilter === "PAID" && !isPaid) return false;
      if (state.paymentFilter === "UNPAID" && isPaid) return false;
      if (state.customerFilter === "LINKED" && !o.customer) return false;
      if (state.customerFilter === "WALKIN" && Boolean(o.customer)) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        (o.customer?.name || "").toLowerCase().includes(q) ||
        (o.customer?.phone || "").toLowerCase().includes(q) ||
        o.items.some((i) => i.productName.toLowerCase().includes(q))
      );
    });
  }, [state.orders, state.activeStage, state.search, state.paymentFilter, state.customerFilter]);

  const sym = store?.currencySymbol || "Rs";

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2.5">
        <div className="flex items-center gap-3">
          <PageBackButton href={ROUTES.DASHBOARD} label="Back" />
          <div>
            <h1 className="text-sm font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="local_shipping" className="text-primary text-base" />
              Order Collection &amp; Delivery Queue
            </h1>
            <p className="text-[11px] text-muted-foreground">Pick ordered items, track status transitions, collect pending payments, and archive completed deliveries.</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <TourTriggerButton onClick={tour.startTour} />
          <Button type="button" variant="outline" size="sm" onClick={() => void refresh()}>
            <GoogleIcon name="refresh" className="text-sm" /><span>Refresh</span>
          </Button>
          <Button type="button" size="sm" onClick={() => router.push(ROUTES.POS)}>
            <GoogleIcon name="point_of_sale" className="text-sm" /><span>New Order (F1)</span>
          </Button>
        </div>
      </div>

      <Card className="p-2.5 bg-card border-border rounded-md space-y-2">
        <div data-tour="fulfillment-stages" className="flex flex-wrap gap-1.5 border-b border-border/60 pb-2">
          {STAGES.map((st) => {
            const count = st.key === "ALL_ACTIVE"
              ? state.orders.filter((o) => (o.fulfillmentStatus || "TO_COLLECT") !== "ARCHIVED").length
              : state.orders.filter((o) => (o.fulfillmentStatus || "TO_COLLECT") === st.key).length;
            return (
              <Button key={st.key} type="button" variant={state.activeStage === st.key ? "default" : "ghost"} size="sm" onClick={() => setState((p) => ({ ...p, activeStage: st.key }))}>
                <span>{st.label}</span>
                <Badge variant="outline" className="ml-1.5 text-[10px] font-mono">{count}</Badge>
              </Button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="w-full sm:w-72">
            <AppSearchBar value={state.search} onChange={(v) => setState((p) => ({ ...p, search: v }))} placeholder="Search order #, customer, phone, item..." />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-40">
              <CustomSelect value={state.paymentFilter} searchable={false} options={[{ value: "ALL", label: "All Payments" }, { value: "PAID", label: "Paid Only" }, { value: "UNPAID", label: "Pay on Delivery" }]} onChange={(v) => setState((p) => ({ ...p, paymentFilter: v }))} />
            </div>
            <div className="w-40">
              <CustomSelect value={state.customerFilter} searchable={false} options={[{ value: "ALL", label: "All Customers" }, { value: "LINKED", label: "Linked Customer" }, { value: "WALKIN", label: "Walk-in Only" }]} onChange={(v) => setState((p) => ({ ...p, customerFilter: v }))} />
            </div>
          </div>
        </div>
      </Card>

      <div data-tour="fulfillment-orders" className="space-y-2">
        {visibleOrders.length === 0 ? (
          <Card className="p-8 text-center text-xs text-muted-foreground bg-card border-border rounded-md">
            No orders match the current stage and filters.
          </Card>
        ) : (
          visibleOrders.map((order) => (
            <FulfillmentOrderRow
              key={order.id}
              order={order}
              currencySymbol={sym}
              activeStage={(order.fulfillmentStatus || "TO_COLLECT") as "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED" | "ARCHIVED"}
              isExpanded={Boolean(state.expandedIds[order.id])}
              paymentMethods={paymentMethods}
              onToggleExpand={() => setState((p) => ({ ...p, expandedIds: { ...p.expandedIds, [order.id]: !p.expandedIds[order.id] } }))}
              onOpenOrder={() => router.push(ROUTES.ORDER_DETAILS(order.id))}
              onOpenCustomer={(cid) => router.push(ROUTES.CUSTOMER_DETAILS(cid))}
              onOpenHistory={() => setState((p) => ({ ...p, historyOrder: order }))}
              onToggleItem={(itemId, nextVal) => void apiClient.execute(() => toggleOrderItemCollectedAction(itemId, nextVal), { loadingMessage: "Updating item...", successMessage: "Item updated" }).then(() => refresh())}
              onUpdateStage={(nextStage) => void apiClient.execute(() => updateOrderFulfillmentStatusAction(order.id, nextStage), { loadingMessage: "Updating status...", successMessage: `Moved to ${nextStage.replace(/_/g, " ")}` }).then(() => refresh())}
              onCollectCash={() => {
                const cash = paymentMethods.find((pm) => pm.code === "CASH") || paymentMethods[0];
                if (cash) void apiClient.execute(() => collectOrderPaymentAction(order.id, [{ paymentMethodCode: cash.code, amount: Number(order.total) }]), { loadingMessage: "Recording payment...", successMessage: "Payment collected" }).then(() => refresh());
              }}
            />
          ))
        )}
      </div>

      <FulfillmentHistoryDialog order={state.historyOrder} onClose={() => setState((p) => ({ ...p, historyOrder: null }))} />
      <AppTourOverlay isOpen={tour.isOpen} steps={tour.steps} stepIndex={tour.stepIndex} onNext={tour.nextStep} onPrev={tour.prevStep} onSkip={tour.skipTour} />
    </div>
  );
}
