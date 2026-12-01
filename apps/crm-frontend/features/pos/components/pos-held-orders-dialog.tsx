"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { PosOrderRecord } from "../types";

export interface PosHeldOrdersDialogProps {
  isOpen: boolean;
  heldOrders: PosOrderRecord[];
  currencySymbol: string;
  onClose: () => void;
  onResume: (order: PosOrderRecord) => void;
}

export function PosHeldOrdersDialog({
  isOpen,
  heldOrders,
  currencySymbol,
  onClose,
  onResume,
}: PosHeldOrdersDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GoogleIcon name="draft" className="text-primary text-lg" />
            Saved Invoice Drafts ({heldOrders.length})
          </DialogTitle>
          <DialogDescription>Select a saved draft to continue editing or finalizing.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2 max-h-80 overflow-y-auto">
          {heldOrders.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">No held bills right now.</p>
          ) : (
            heldOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between gap-3 p-3 border border-border rounded-md bg-card">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-foreground">{order.draftTitle || "Untitled Draft"}</span>
                    <Badge variant="secondary" className="font-mono text-[10px]">{order.orderNumber}</Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {order.items.length} item(s) • {currencySymbol} {Number(order.total).toFixed(2)} • {order.storeName}
                  </p>
                </div>
                <Button type="button" size="sm" onClick={() => onResume(order)}>
                  Resume
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
