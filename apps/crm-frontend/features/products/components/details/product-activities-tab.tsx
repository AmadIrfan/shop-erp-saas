"use client";

import React from "react";
import { ActivityTimeline } from "@/components/ui/activity-timeline";
import type { ProductActivityItem } from "@/features/products/types";

export interface ProductActivitiesTabProps {
  activities: ProductActivityItem[];
  isLoading: boolean;
}

export function ProductActivitiesTab({ activities, isLoading }: ProductActivitiesTabProps) {
  return (
    <div className="space-y-3 p-1">
      <div className="flex items-center justify-between pb-1 border-b border-border/60">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Historical Audit Trail & Changes
        </h3>
        <span className="text-[11px] font-mono text-muted-foreground">
          {activities.length} total entries
        </span>
      </div>

      <ActivityTimeline
        items={activities}
        isLoading={isLoading}
        emptyTitle="No Historical Updates Recorded"
        emptyDescription="When this product is updated, price adjustments, stock allocations, and category assignments are recorded chronologically."
      />
    </div>
  );
}
