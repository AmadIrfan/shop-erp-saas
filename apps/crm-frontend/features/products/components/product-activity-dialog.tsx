"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ActivityTimeline } from "@/components/ui/activity-timeline";
import type { ProductItem, ProductActivityItem } from "../types";

export interface ProductActivityDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductItem | null;
  activities: ProductActivityItem[];
  isLoading: boolean;
}

export function ProductActivityDialog({
  isOpen,
  onClose,
  product,
  activities,
  isLoading,
}: ProductActivityDialogProps) {
  if (!product) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GoogleIcon name="history" className="text-primary text-xl" />
            Audit History & Price Fluctuations
          </DialogTitle>
          <DialogDescription>
            Chronological audit trail for{" "}
            <span className="font-semibold text-foreground">{product.name}</span> (SKU: {product.sku})
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 py-3">
          <ActivityTimeline
            items={activities}
            isLoading={isLoading}
            emptyTitle="No Activity Records Yet"
            emptyDescription="Price updates, stock transfers, and specification changes will appear here chronologically."
          />
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
