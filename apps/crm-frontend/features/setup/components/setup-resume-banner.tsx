"use client";

import * as React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";
import type { SetupDraftProgress, SetupFormValues } from "../types";

export interface SetupResumeBannerProps {
  draft: SetupDraftProgress | null;
  onResume: (draftValues: SetupFormValues, stepNumber: number) => void;
  onDiscard: () => void;
}

export function SetupResumeBanner({ draft, onResume, onDiscard }: SetupResumeBannerProps) {
  if (!draft || !draft.formData) return null;

  const stepName = `Step ${draft.currentStep}`;
  const storeLabel = draft.formData.storeName || draft.formData.appName || "Store Draft";

  return (
    <div className="rounded-md border border-primary/30 bg-primary/10 p-3 sm:p-4 text-foreground flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs animate-in fade-in-50 duration-200">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="h-8 w-8 rounded-sm bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-xs">
          <GoogleIcon name="history_toggle_drop_down" className="text-lg" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-2 truncate">
            <span>Unfinished Setup Draft Found</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-primary/20 text-primary border border-primary/30">
              {stepName}
            </span>
          </h4>
          <p className="text-[11px] text-muted-foreground truncate">
            We recovered saved progress for <span className="font-medium text-foreground">{storeLabel}</span>. Would you like to resume where you left off?
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onDiscard}
          className="h-8 text-xs px-2.5 rounded-sm border-border bg-card hover:bg-accent text-muted-foreground hover:text-foreground"
        >
          <GoogleIcon name="close" className="text-xs mr-1" />
          <span>Discard</span>
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={() => onResume(draft.formData, draft.currentStep)}
          className="h-8 text-xs px-3 rounded-sm bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-xs"
        >
          <GoogleIcon name="play_arrow" className="text-xs mr-1" />
          <span>Resume Setup</span>
        </Button>
      </div>
    </div>
  );
}

