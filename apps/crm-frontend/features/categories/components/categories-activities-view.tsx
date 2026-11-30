"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ActivityTimeline } from "@/components/ui/activity-timeline";
import type { CategoryActivityItem } from "../types";

export interface CategoriesActivitiesViewProps {
  activities: CategoryActivityItem[];
  isLoading: boolean;
  onRefresh: () => void;
}

export function CategoriesActivitiesView({
  activities,
  isLoading,
  onRefresh,
}: CategoriesActivitiesViewProps) {
  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between pb-1 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <GoogleIcon name="history" className="text-primary text-base" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Store-Wide Category Lifecycle &amp; Audit Trail
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-muted-foreground">
            Showing <strong>{activities.length}</strong> events
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={onRefresh}
            disabled={isLoading}
            className="h-7 text-xs gap-1.5 px-2.5 rounded-sm"
          >
            <GoogleIcon name="refresh" className={`text-xs ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh Feed</span>
          </Button>
        </div>
      </div>

      <div className="p-3 bg-card border border-border rounded-md shadow-2xs">
        <ActivityTimeline
          items={activities}
          isLoading={isLoading}
          emptyTitle="No Store Category Activities Logged"
          emptyDescription="Department creations, subcategory assignments, edits, soft deletes, and restores across all categories will appear here chronologically."
        />
      </div>
    </div>
  );
}

