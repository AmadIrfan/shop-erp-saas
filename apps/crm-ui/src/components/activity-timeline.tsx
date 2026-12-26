"use client";

import * as React from "react";
import { Badge } from "./badge";
import { DynamicIcon } from "./app-icon";
import { GoogleIcon } from "./google-icon";
import { LoadingState } from "./loading-state";
import { EmptyState } from "./empty-state";
import { cn } from "../lib/utils";

export interface TimelineActivityItem {
  id: string;
  actionType: string;
  description?: string | null;
  fieldName?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  performedByName: string;
  createdAt: string | Date;
  categoryName?: string;
  notes?: string | null;
  reason?: string | null;
}

export interface ActivityTimelineProps {
  items: TimelineActivityItem[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

interface TimeBucket {
  label: string;
  items: TimelineActivityItem[];
}

function getTimeBucket(date: Date, now: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((today.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return "This Week";
  if (diffDays < 30) return "Earlier this Month";
  return "Older";
}

function groupItemsByTime(items: TimelineActivityItem[]): TimeBucket[] {
  const now = new Date();
  const bucketMap = new Map<string, TimelineActivityItem[]>();
  const order = ["Today", "Yesterday", "This Week", "Earlier this Month", "Older"];

  items.forEach((item) => {
    const bucket = getTimeBucket(new Date(item.createdAt), now);
    if (!bucketMap.has(bucket)) bucketMap.set(bucket, []);
    bucketMap.get(bucket)!.push(item);
  });

  return order
    .filter((label) => bucketMap.has(label))
    .map((label) => ({ label, items: bucketMap.get(label)! }));
}

function getActionMeta(actionType: string): { label: string; icon: string; color: string } {
  switch (actionType) {
    case "CREATION":
    case "SUBCATEGORY_ADDED":
      return { label: "Created", icon: "add_circle", color: "text-emerald-600 border-emerald-500/40" };
    case "DELETION":
      return { label: "Moved to Trash", icon: "delete", color: "text-rose-500 border-rose-500/40" };
    case "RESTORE":
      return { label: "Restored", icon: "restore", color: "text-blue-500 border-blue-500/40" };
    case "PRICE_UPDATE":
    case "COST_UPDATE":
      return { label: "Price Modified", icon: "payments", color: "text-amber-500 border-amber-500/40" };
    case "STOCK_ADJUSTMENT":
      return { label: "Stock Adjustment", icon: "inventory_2", color: "text-indigo-500 border-indigo-500/40" };
    case "CATEGORY_ASSIGNMENT":
      return { label: "Category Assignment", icon: "category", color: "text-purple-500 border-purple-500/40" };
    default:
      return { label: actionType.replace(/_/g, " "), icon: "edit", color: "text-primary border-primary/40" };
  }
}

export function ActivityTimeline({
  items,
  isLoading = false,
  emptyTitle = "No Activity Recorded",
  emptyDescription = "All chronological lifecycle events and historical modifications will appear here automatically.",
  className,
}: ActivityTimelineProps) {
  if (isLoading) {
    return <LoadingState message="Loading chronological activity trail..." />;
  }

  if (items.length === 0) {
    return <EmptyState icon="history" title={emptyTitle} description={emptyDescription} />;
  }

  const buckets = groupItemsByTime(items);

  return (
    <div className={cn("space-y-5", className)}>
      {buckets.map((bucket) => (
        <div key={bucket.label} className="space-y-3">
          {/* Time Bucket Section Header */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-sm border border-border/60">
              {bucket.label}
            </span>
            <div className="flex-1 h-px bg-border/60" />
            <span className="text-[10px] font-mono text-muted-foreground">{bucket.items.length} events</span>
          </div>

          {/* Continuous Timeline Track */}
          <div className="relative border-l-2 border-border/80 ml-3 pl-4 space-y-3">
            {bucket.items.map((act) => {
              const meta = getActionMeta(act.actionType);
              const dateObj = new Date(act.createdAt);
              const timeStr = dateObj.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

              return (
                <div key={act.id} className="relative group">
                  {/* Timeline Milestone Node Dot */}
                  <div
                    className={cn(
                      "absolute -left-[23px] top-1 h-3.5 w-3.5 rounded-full bg-background border-2 flex items-center justify-center shadow-2xs",
                      meta.color
                    )}
                  >
                    <div className="h-1 w-1 rounded-full bg-current" />
                  </div>

                  {/* High-Density Activity Card */}
                  <div className="p-2.5 rounded-md border border-border/80 bg-card/70 hover:bg-card hover:border-primary/40 transition-colors shadow-2xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge variant="outline" className="text-[10px] font-semibold py-0 px-1.5 gap-1">
                          <DynamicIcon name={meta.icon} className="text-[10px]" />
                          <span>{meta.label}</span>
                        </Badge>
                        {act.categoryName && (
                          <span className="text-[10px] font-semibold text-primary bg-primary/10 px-1.5 py-0.2 rounded-xs border border-primary/20">
                            {act.categoryName}
                          </span>
                        )}
                        <span className="text-xs font-semibold text-foreground">
                          {act.description || "Activity recorded"}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">{timeStr}</span>
                    </div>

                    {/* Diff Pill */}
                    {act.oldValue !== null && act.oldValue !== undefined && act.newValue !== null && act.newValue !== undefined && (
                      <div className="flex items-center gap-1.5 text-[11px] font-mono bg-muted/40 px-2 py-0.5 rounded-xs border border-border/40 w-fit">
                        <span className="line-through text-muted-foreground">{act.oldValue || "(none)"}</span>
                        <GoogleIcon name="arrow_forward" className="text-[10px] text-muted-foreground" />
                        <span className="font-bold text-foreground">{act.newValue}</span>
                      </div>
                    )}

                    {act.reason && <div className="text-[11px] text-muted-foreground">Reason: {act.reason}</div>}

                    {/* Performer Footer */}
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground pt-1 border-t border-border/40">
                      <GoogleIcon name="person" className="text-[10px]" />
                      <span>{act.performedByName || "Admin"}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
