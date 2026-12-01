"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import {
  collectOrderPaymentAction,
  fetchOrdersAction,
  toggleOrderItemCollectedAction,
  updateOrderFulfillmentStatusAction,
} from "@/features/pos/actions";
import type { PosOrderRecord, PosPaymentMethod, PosStoreInfo } from "@/features/pos/types";

interface FulfillmentState {
  orders: PosOrderRecord[];
  activeStage: "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED";
}

const STAGES: Array<{ key: FulfillmentState["activeStage"]; label: string }> = [
  { key: "TO_COLLECT", label: "To Collect" },
  { key: "COLLECTING", label: "Collecting" },
  { key: "READY_TO_DELIVER", label: "Ready to Deliver" },
  { key: "DELIVERED", label: "Delivered" },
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
  const [state, setState] = React.useState<FulfillmentState>({
    orders: initialOrders.filter((o) => o.status !== "HOLD" && o.status !== "VOID"),
    activeStage: "TO_COLLECT",
  });

  const refresh = async () => {
    const res = await fetchOrdersAction("ALL");
    if (res.success && res.data) {
      setState((p) => ({ ...p, orders: res.data!.filter((o) => o.status !== "HOLD" && o.status !== "VOID") }));
    }
  };

  const visibleOrders = state.orders.filter((o) => (o.fulfillmentStatus || "TO_COLLECT") === state.activeStage);
  const sym = store?.currencySymbol || "Rs";

  return (
    <div className="max-w-7xl mx-auto w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-md px-4 py-3">
        <div className="flex items-center gap-3">
          <PageBackButton href={ROUTES.DASHBOARD} label="Dashboard" />
          <div>
            <h1 className="text-base font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="local_shipping" className="text-primary text-lg" />
              Order Collection &amp; Delivery Queue
            </h1>
            <p className="text-xs text-muted-foreground">
              Pick ordered items from store shelves, mark ready to deliver, and collect payment on delivery if unpaid.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => void refresh()}>
            <GoogleIcon name="refresh" className="text-sm" /><span>Refresh</span>
          </Button>
          <Button type="button" size="sm" onClick={() => router.push(ROUTES.POS)}>
            <GoogleIcon name="point_of_sale" className="text-sm" /><span>New Order (F1)</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 bg-card border border-border rounded-md p-2">
        {STAGES.map((st) => {
          const count = state.orders.filter((o) => (o.fulfillmentStatus || "TO_COLLECT") === st.key).length;
          return (
            <Button
              key={st.key}
              type="button"
              variant={state.activeStage === st.key ? "default" : "ghost"}
              size="sm"
              onClick={() => setState((p) => ({ ...p, activeStage: st.key }))}
            >
              <span>{st.label}</span>
              <Badge variant="secondary" className="text-[10px] font-mono">{count}</Badge>
            </Button>
          );
        })}
      </div>

      {visibleOrders.length === 0 ? (
        <Card className="p-10 text-center text-xs text-muted-foreground">No orders in &quot;{STAGES.find((s) => s.key === state.activeStage)?.label}&quot;.</Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {visibleOrders.map((order) => {
            const isUnpaid = order.paymentStatus === "UNPAID" || order.status === "PENDING_PAYMENT";
            const defaultMethod = paymentMethods[0]?.code || "CASH";
            return (
              <Card key={order.id} className="p-4 bg-card border-border rounded-md space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-primary">{order.orderNumber}</span>
                      <Badge variant={isUnpaid ? "destructive" : "secondary"} className="text-[10px]">
                        {isUnpaid ? "Pay on Delivery" : "Paid"}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {order.storeName.replace(/Godown/gi, "Store")} • {order.notes || "Walk-in"} • {sym} {Number(order.total).toFixed(2)}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground">{new Date(order.createdAt).toLocaleTimeString()}</span>
                </div>

                <div className="space-y-1.5">
                  {order.items.map((item) => (
                    <label key={item.id || item.productId} className="flex items-center justify-between p-2 rounded-md bg-muted/30 border border-border/60 text-xs cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(item.isCollected)}
                          onChange={async (e) => {
                            if (!item.id) return;
                            await toggleOrderItemCollectedAction(item.id, e.target.checked);
                            await refresh();
                          }}
                          className="h-4 w-4 rounded-sm accent-primary"
                        />
                        <span className={item.isCollected ? "line-through text-muted-foreground" : "font-medium text-foreground"}>
                          {item.productName}
                        </span>
                      </div>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {item.quantity} {item.unitSymbol}
                      </Badge>
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {isUnpaid && (
                    <Button type="button" variant="outline" size="sm" onClick={async () => {
                      const res = await apiClient.execute(() => collectOrderPaymentAction(order.id, [{ paymentMethodCode: defaultMethod, amount: Number(order.total) }]), { loadingMessage: "Recording payment...", successMessage: "Payment collected" });
                      if (res.success) await refresh();
                    }}>
                      <GoogleIcon name="payments" className="text-sm text-emerald-500" />
                      <span>Collect Payment ({sym} {Number(order.total).toFixed(2)})</span>
                    </Button>
                  )}

                  {(order.fulfillmentStatus === "TO_COLLECT" || order.fulfillmentStatus === "COLLECTING") && (
                    <Button type="button" size="sm" onClick={async () => {
                      const res = await apiClient.execute(() => updateOrderFulfillmentStatusAction(order.id, "READY_TO_DELIVER"), { loadingMessage: "Updating...", successMessage: "Marked Ready to Deliver" });
                      if (res.success) await refresh();
                    }}>
                      <GoogleIcon name="check_circle" className="text-sm" /><span>Ready to Deliver</span>
                    </Button>
                  )}

                  {order.fulfillmentStatus === "READY_TO_DELIVER" && (
                    <Button type="button" size="sm" onClick={async () => {
                      const res = await apiClient.execute(() => updateOrderFulfillmentStatusAction(order.id, "DELIVERED"), { loadingMessage: "Delivering...", successMessage: "Order Delivered" });
                      if (res.success) await refresh();
                    }}>
                      <GoogleIcon name="local_shipping" className="text-sm" /><span>Mark Delivered</span>
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
