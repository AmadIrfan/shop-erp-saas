"use client";

import * as React from "react";

export interface DashboardLoadingViewProps {
  message?: string;
}

export function DashboardLoadingView({ message }: DashboardLoadingViewProps) {
  return (
    <div className="max-w-5xl mx-auto w-full py-3 space-y-3" aria-label={message || "Loading dashboard"}>
      {/* Toolbar Skeleton */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="h-9 w-full sm:w-80 rounded-md bg-muted/60 animate-pulse border border-border/50" />
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <div className="h-8 w-28 rounded-md bg-muted/60 animate-pulse border border-border/50" />
          <div className="h-8 w-36 rounded-md bg-muted/60 animate-pulse border border-border/50" />
        </div>
      </div>

      {/* Metro Tile Grid Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 auto-rows-[132px]">
        {Array.from({ length: 12 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-md bg-muted/50 animate-pulse border border-border/50 p-3 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="h-6 w-6 rounded-sm bg-muted-foreground/20" />
              <div className="h-4 w-10 rounded-sm bg-muted-foreground/15" />
            </div>
            <div className="space-y-1.5">
              <div className="h-3.5 w-24 rounded-sm bg-muted-foreground/25" />
              <div className="h-2.5 w-16 rounded-sm bg-muted-foreground/15" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
