"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ActivityTimeline } from "@/components/ui/activity-timeline";
import type { CategoryActivityItem } from "../../types";

export interface CategoryActivitiesTabProps {
  activities: CategoryActivityItem[];
  allActivities?: CategoryActivityItem[];
  activityScope: "category" | "all";
  onScopeChange: (scope: "category" | "all") => void;
  isLoading: boolean;
}

export function CategoryActivitiesTab({
  activities,
  allActivities = [],
  activityScope,
  onScopeChange,
  isLoading,
}: CategoryActivitiesTabProps) {
  const currentList = activityScope === "category" ? activities : allActivities;

  return (
    <div className="space-y-3">
      {/* Scope Switcher Bar */}
      <div className="flex items-center justify-between pb-1 flex-wrap gap-2">
        <div className="flex items-center gap-1.5 bg-muted/60 p-0.5 rounded-md border border-border">
          <Button
            type="button"
            size="sm"
            variant={activityScope === "category" ? "default" : "ghost"}
            onClick={() => onScopeChange("category")}
            className="h-6 text-[11px] px-2.5 py-0 rounded-sm font-medium"
          >
            This Category ({activities.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activityScope === "all" ? "default" : "ghost"}
            onClick={() => onScopeChange("all")}
            className="h-6 text-[11px] px-2.5 py-0 rounded-sm font-medium"
          >
            All Categories Feed ({allActivities.length})
          </Button>
        </div>

        <span className="text-[11px] font-mono text-muted-foreground">
          Showing <strong>{currentList.length}</strong> activity events
        </span>
      </div>

      {/* Chronological Time-Based Activity Timeline */}
      <ActivityTimeline
        items={currentList}
        isLoading={isLoading}
        emptyTitle="No Category Activities Logged"
        emptyDescription="Department updates, subcategory hierarchy links, soft deletes, and restores will be recorded chronologically."
      />
    </div>
  );
}
