"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { formatLocalDateTime } from "@/lib/date-utils";
import type { PurchaseOrderRecord } from "../types";

export interface PoDetailDialogProps {
  order: PurchaseOrderRecord | null;
  currencySymbol: string;
  onClose: () => void;
  onReceive: (order: PurchaseOrderRecord) => void;
  onCancelPo: (order: PurchaseOrderRecord) => void;
}

export function PoDetailDialog({ order, currencySymbol, onClose, onReceive, onCancelPo }: PoDetailDialogProps) {
  if (!order) return null;

  return (
    <Dialog open={Boolean(order)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-2 pr-6">
            <span className="font-mono">{order.poNumber}</span>
            <Badge variant={order.status === "RECEIVED" ? "secondary" : "outline"} className="text-[10px] font-mono">
              {order.status}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-md border border-border p-2.5 bg-muted/20">
            <div><span className="text-[10px] text-muted-foreground block">Supplier</span><strong>{order.supplierName}</strong></div>
            <div><span className="text-[10px] text-muted-foreground block">Receiving Store</span><strong>{order.storeName}</strong></div>
            <div><span className="text-[10px] text-muted-foreground block">Created</span><span className="font-mono">{formatLocalDateTime(order.createdAt)}</span></div>
          </div>

          <div className="border border-border rounded-md divide-y divide-border/60 max-h-60 overflow-y-auto">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between px-3 py-2 gap-2">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{item.productName}</p>
                  <p className="text-[10px] font-mono text-muted-foreground">
                    Received {Number(item.receivedQty)} / {Number(item.orderedQty)} @ {currencySymbol} {Number(item.unitCost).toFixed(2)}
                  </p>
                </div>
                <span className="font-mono font-semibold shrink-0">{currencySymbol} {Number(item.lineTotal).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2">
            <div className="text-[11px] text-muted-foreground">{order.notes || "No notes"}</div>
            <div className="flex items-center gap-4 font-mono">
              <span>Total: <strong>{currencySymbol} {Number(order.total).toFixed(2)}</strong></span>
              <span>Paid: <strong>{currencySymbol} {Number(order.paidAmount).toFixed(2)}</strong></span>
              <span>Due: <strong className="text-destructive">{currencySymbol} {Number(order.balanceDue).toFixed(2)}</strong></span>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-1.5">
          {order.status === "ORDERED" && (
            <Button type="button" variant="destructive" size="sm" onClick={() => onCancelPo(order)}>
              <GoogleIcon name="cancel" className="text-sm" /><span>Cancel PO</span>
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
            <GoogleIcon name="print" className="text-sm" /><span>Print</span>
          </Button>
          {order.status !== "RECEIVED" && order.status !== "CANCELLED" && (
            <Button type="button" size="sm" onClick={() => { onClose(); onReceive(order); }}>
              <GoogleIcon name="inventory" className="text-sm" /><span>Receive Stock</span>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
