"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDateTime } from "@/lib/date-utils";
import { fetchOrderFulfillmentHistoryAction, type FulfillmentHistoryEntry } from "@/features/pos/actions/customer-actions";
import type { PosOrderRecord } from "@/features/pos/types";

export interface FulfillmentHistoryDialogProps {
  order: PosOrderRecord | null;
  onClose: () => void;
}

export function FulfillmentHistoryDialog({ order, onClose }: FulfillmentHistoryDialogProps) {
  const [state, setState] = React.useState<{ items: FulfillmentHistoryEntry[]; isLoading: boolean }>({
    items: [],
    isLoading: false,
  });

  React.useEffect(() => {
    if (!order) return;
    let active = true;
    void fetchOrderFulfillmentHistoryAction(order.id).then((res) => {
      if (!active) return;
      setState({ isLoading: false, items: res.success && res.data ? res.data : [] });
    });
    return () => { active = false; };
  }, [order]);

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold">
            <GoogleIcon name="history" className="text-base text-primary" />
            <span>Status History — #{order?.orderNumber}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="border border-border rounded-md divide-y divide-border/50 max-h-72 overflow-y-auto text-xs">
          {state.isLoading ? (
            <p className="p-4 text-center text-muted-foreground">Loading history...</p>
          ) : state.items.length === 0 ? (
            <p className="p-4 text-center text-muted-foreground">No status transitions recorded yet.</p>
          ) : (
            state.items.map((h) => (
              <div key={h.id} className="p-2.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-mono text-[10px]">
                    <Badge variant="outline">{h.fromStatus || "NEW"}</Badge>
                    <GoogleIcon name="arrow_forward" className="text-xs text-muted-foreground" />
                    <Badge variant="secondary">{h.toStatus}</Badge>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">{formatLocalDateTime(h.createdAt)}</span>
                </div>
                <p className="text-[11px] text-foreground">
                  Moved by <span className="font-semibold">{h.performedByName}</span>
                  {h.notes ? ` • ${h.notes}` : ""}
                </p>
              </div>
            ))
          )}
        </div>

        <DialogFooter>
          <Button type="button" size="sm" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
