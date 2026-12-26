"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDateTime } from "@/lib/date-utils";
import type { PosOrderRecord, PosPaymentMethod } from "@/features/pos/types";

export interface FulfillmentOrderRowProps {
  order: PosOrderRecord;
  currencySymbol: string;
  activeStage: "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED" | "ARCHIVED";
  isExpanded: boolean;
  paymentMethods: PosPaymentMethod[];
  onToggleExpand: () => void;
  onOpenOrder: () => void;
  onOpenCustomer: (customerId: string) => void;
  onOpenHistory: () => void;
  onToggleItem: (itemId: string, nextVal: boolean) => void;
  onUpdateStage: (nextStage: "READY_TO_DELIVER" | "DELIVERED" | "ARCHIVED") => void;
  onCollectCash: () => void;
}

export function FulfillmentOrderRow({
  order,
  currencySymbol,
  activeStage,
  isExpanded,
  paymentMethods,
  onToggleExpand,
  onOpenOrder,
  onOpenCustomer,
  onOpenHistory,
  onToggleItem,
  onUpdateStage,
  onCollectCash,
}: FulfillmentOrderRowProps) {
  const isPaid = order.paymentStatus === "PAID" || order.status === "COMPLETED";
  const allCollected = order.items.length > 0 && order.items.every((i) => i.isCollected);
  const collectedCount = order.items.filter((i) => i.isCollected).length;
  const isArchived = activeStage === "ARCHIVED";

  return (
    <Card className="p-3 bg-card border-border rounded-md space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onOpenOrder} className="h-auto p-0 font-mono font-bold text-sm text-primary">
              #{order.orderNumber}
            </Button>
            <Badge variant={isPaid ? "secondary" : "destructive"} className="text-[10px]">
              {isPaid ? "Paid" : "Pay on Delivery"}
            </Badge>
            <Badge variant="outline" className="text-[10px] font-mono">
              {activeStage.replace(/_/g, " ")}
            </Badge>
            <Badge variant="outline" className="text-[10px] font-mono">
              {currencySymbol} {Number(order.total).toFixed(2)}
            </Badge>
            <span className="text-[11px] font-mono text-muted-foreground">{formatLocalDateTime(order.createdAt)}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{order.storeName}</span>
            <span>•</span>
            {order.customer ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => onOpenCustomer(order.customer!.id)} className="h-auto p-0 text-xs font-semibold text-foreground">
                {order.customer.name}
                {order.customer.phone ? ` • ${order.customer.phone}` : ""}
                {order.customer.address ? ` • ${order.customer.address}` : ""}
              </Button>
            ) : (
              <span>Walk-in Customer</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={onToggleExpand}>
            <GoogleIcon name={isExpanded ? "expand_less" : "expand_more"} className="text-sm" />
            <span>Items ({collectedCount}/{order.items.length})</span>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onOpenHistory}>
            <GoogleIcon name="history" className="text-sm" />
            <span>History</span>
          </Button>
          {activeStage !== "READY_TO_DELIVER" && activeStage !== "DELIVERED" && !isArchived && (
            <Button type="button" variant="outline" size="sm" disabled={!allCollected} onClick={() => onUpdateStage("READY_TO_DELIVER")}>
              Ready to Deliver
            </Button>
          )}
          {activeStage !== "DELIVERED" && !isArchived && (
            <Button type="button" size="sm" onClick={() => onUpdateStage("DELIVERED")}>
              <GoogleIcon name="check_circle" className="text-sm" /><span>Mark Delivered</span>
            </Button>
          )}
          {activeStage === "DELIVERED" && (
            <Button type="button" variant="outline" size="sm" onClick={() => onUpdateStage("ARCHIVED")}>
              <GoogleIcon name="archive" className="text-sm" /><span>Archive</span>
            </Button>
          )}
          {!isPaid && !isArchived && paymentMethods.length > 0 && (
            <Button type="button" size="sm" onClick={onCollectCash}>
              Collect {currencySymbol} {Number(order.total).toFixed(2)}
            </Button>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-1.5 pt-2 border-t border-border/60">
          {order.items.map((item) => (
            <div
              key={item.id || item.productId}
              onClick={() => !isArchived && item.id && onToggleItem(item.id, !item.isCollected)}
              className={`flex items-center justify-between px-2.5 py-1.5 rounded-md border text-xs ${
                item.isCollected ? "bg-emerald-500/10 border-emerald-500/30" : "bg-muted/20 border-border"
              } ${isArchived ? "opacity-75" : "cursor-pointer"}`}
            >
              <div className="flex items-center gap-2">
                <GoogleIcon name={item.isCollected ? "check_box" : "check_box_outline_blank"} className={`text-base ${item.isCollected ? "text-emerald-600" : "text-muted-foreground"}`} />
                <span className={item.isCollected ? "line-through text-muted-foreground" : "font-medium"}>{item.productName}</span>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">{item.quantity} {item.unitSymbol}</Badge>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
