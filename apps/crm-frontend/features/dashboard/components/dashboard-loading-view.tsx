"use client";

import * as React from "react";
import { AppIcon } from "@/components/ui/app-icon";

export interface DashboardLoadingViewProps {
  message?: string;
}

export function DashboardLoadingView({
  message = "Loading Shop POS...",
}: DashboardLoadingViewProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground font-sans">
      <div className="flex flex-col items-center gap-3">
        <div className="relative flex items-center justify-center">
          <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          <div className="absolute">
            <AppIcon name="storefront" className="text-sm text-primary animate-pulse" />
          </div>
        </div>
        <div className="flex flex-col items-center text-center">
          <span className="text-xs font-mono font-medium text-foreground tracking-tight">
            {message}
          </span>
          <span className="text-[10px] text-muted-foreground mt-0.5">
            Connecting local PostgreSQL 18 engine & hardware peripherals...
          </span>
        </div>
      </div>
    </div>
  );
}

