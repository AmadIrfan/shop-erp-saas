"use client";

import * as React from "react";
import type { StoreMetadataSummary } from "../types";

export interface DashboardFooterProps {
  store: StoreMetadataSummary | null;
}

export function DashboardFooter({ store }: DashboardFooterProps) {
  return (
    <footer className="border-t border-border bg-card/50 py-2.5 px-6 text-center sm:text-left">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-[11px] text-muted-foreground gap-2">
        <div>
          <span>{store?.storeName || "Shop POS"}</span>
          <span className="mx-1.5">·</span>
          <span>Branch {store?.branchCode || "MAIN-01"}</span>
          <span className="mx-1.5">·</span>
          <span>Offline First Local PostgreSQL Engine</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="font-mono text-[10px]">SYSTEM READY</span>
        </div>
      </div>
    </footer>
  );
}

