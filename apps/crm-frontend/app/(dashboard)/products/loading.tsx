import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-72 rounded-sm" />
          <Skeleton className="h-3 w-96 rounded-sm" />
        </div>
        <Skeleton className="h-8 w-32 rounded-md" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-card border border-border rounded-md">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <Skeleton className="h-8 w-64 rounded-md" />
          <Skeleton className="h-8 w-44 rounded-md" />
          <Skeleton className="h-8 w-44 rounded-md" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-32 rounded-md" />
          <Skeleton className="h-8 w-32 rounded-md" />
        </div>
      </div>

      <div className="rounded-md border border-border overflow-hidden bg-card/50 p-4 space-y-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4 py-2 border-b border-border/40 last:border-0">
            <Skeleton className="h-4 w-28 rounded-sm" />
            <Skeleton className="h-4 w-60 rounded-sm" />
            <Skeleton className="h-4 w-24 rounded-sm" />
            <Skeleton className="h-4 w-20 rounded-sm" />
            <Skeleton className="h-4 w-28 rounded-sm" />
            <Skeleton className="h-6 w-16 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

