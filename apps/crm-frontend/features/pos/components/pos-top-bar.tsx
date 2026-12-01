"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";

export interface PosTopBarProps {
  storeName: string;
  activeOrderNumber?: string;
  isAutoSaving: boolean;
  lastSavedAt?: string;
  heldCount: number;
  cartEmpty: boolean;
  canSaveDraft: boolean;
  onNewInvoice: () => void;
  onOpenHeld: () => void;
  onSaveDraft: () => void;
  onPrintPreview: () => void;
  onOpenFinalize: () => void;
}

export function PosTopBar({
  storeName, activeOrderNumber, isAutoSaving, lastSavedAt, heldCount,
  cartEmpty, canSaveDraft, onNewInvoice, onOpenHeld, onSaveDraft, onPrintPreview, onOpenFinalize,
}: PosTopBarProps) {
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2">
      <div className="flex items-center gap-2.5">
        <GoogleIcon name="point_of_sale" className="text-primary text-lg" />
        <span className="text-sm font-bold text-foreground">{storeName || "POS Terminal"}</span>
        <Badge variant="secondary" className="font-mono text-[10px]">
          {activeOrderNumber || "Auto 10-Digit #"}
        </Badge>
        {isAutoSaving ? (
          <Badge variant="outline" className="text-[10px] font-mono">Saving...</Badge>
        ) : lastSavedAt ? (
          <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
            Synced {lastSavedAt}
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button type="button" variant="outline" size="sm" onClick={onNewInvoice}>
          <GoogleIcon name="add" className="text-sm" /><span>New</span>
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onOpenHeld}>
          <GoogleIcon name="draft" className="text-sm text-primary" /><span>Drafts ({heldCount})</span>
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={!canSaveDraft} onClick={onSaveDraft}>
          <GoogleIcon name="save" className="text-sm" /><span>Save Draft (Alt+H)</span>
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={cartEmpty} onClick={onPrintPreview}>
          <GoogleIcon name="visibility" className="text-sm text-primary" /><span>Print View</span>
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.FULFILLMENT)}>
          <GoogleIcon name="local_shipping" className="text-sm" /><span>Collection (F11)</span>
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.ORDERS)}>
          <GoogleIcon name="receipt_long" className="text-sm" /><span>Orders (F7)</span>
        </Button>
        <Button type="button" size="sm" disabled={cartEmpty} onClick={onOpenFinalize}>
          <GoogleIcon name="print" className="text-sm" /><span>Save / Print (Ctrl+S)</span>
        </Button>
      </div>
    </div>
  );
}
