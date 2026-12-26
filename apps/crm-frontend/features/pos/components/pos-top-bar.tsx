"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { TourTriggerButton } from "@/features/tour";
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
  onRequestDiscard: () => void;
  onOpenHeld: () => void;
  onSaveDraft: () => void;
  onPrintPreview: () => void;
  onOpenFinalize: () => void;
  onStartTour?: () => void;
}

export function PosTopBar({
  storeName, activeOrderNumber, isAutoSaving, lastSavedAt, heldCount,
  cartEmpty, canSaveDraft, onNewInvoice, onRequestDiscard, onOpenHeld, onSaveDraft, onPrintPreview, onOpenFinalize, onStartTour,
}: PosTopBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3 py-1.5">
      <div className="flex items-center gap-2 min-w-0">
        <PageBackButton href={ROUTES.DASHBOARD} label="Back" />
        <GoogleIcon name="point_of_sale" className="text-primary text-base shrink-0" />
        <span className="text-xs font-bold text-foreground truncate max-w-[190px]">{storeName || "POS Terminal"}</span>
        <Badge variant="secondary" className="font-mono text-[10px] shrink-0">
          {activeOrderNumber || "Auto #"}
        </Badge>
        {isAutoSaving ? (
          <Badge variant="outline" className="text-[10px] font-mono shrink-0">Saving...</Badge>
        ) : lastSavedAt ? (
          <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 shrink-0">
            Synced {lastSavedAt}
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {onStartTour && <TourTriggerButton onClick={onStartTour} />}
        <Button type="button" variant="outline" size="sm" onClick={onNewInvoice}>
          <GoogleIcon name="add" className="text-sm" /><span>New</span>
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={!canSaveDraft} onClick={onRequestDiscard}>
          <GoogleIcon name="delete_sweep" className="text-sm text-destructive" /><span>Discard</span>
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onOpenHeld}>
          <GoogleIcon name="draft" className="text-sm text-primary" /><span>Drafts ({heldCount})</span>
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={!canSaveDraft} onClick={onSaveDraft}>
          <GoogleIcon name="save" className="text-sm" /><span>Hold (Alt+H)</span>
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={cartEmpty} onClick={onPrintPreview}>
          <GoogleIcon name="visibility" className="text-sm text-primary" /><span>Preview</span>
        </Button>
        <Button type="button" size="sm" data-tour="pos-finalize" disabled={cartEmpty} onClick={onOpenFinalize}>
          <GoogleIcon name="print" className="text-sm" /><span>Save / Print (Ctrl+S)</span>
        </Button>
      </div>
    </div>
  );
}
