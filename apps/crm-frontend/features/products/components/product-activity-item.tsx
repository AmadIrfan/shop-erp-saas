"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ACTION_TYPE_META } from "../constants";
import type { ProductActivityItem } from "../types";

export interface ProductActivityItemProps {
  activity: ProductActivityItem;
}

export function ProductActivityRow({ activity }: ProductActivityItemProps) {
  const meta = ACTION_TYPE_META[activity.actionType] || {
    label: activity.actionType,
    badgeVariant: "outline",
  };

  const formattedDate = new Date(activity.createdAt).toLocaleString("en-PK", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="relative pl-6 pb-5 last:pb-1 border-l-2 border-border/80 ml-2">
      <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-background border-2 border-primary flex items-center justify-center">
        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
      </div>

      <div className="flex flex-col gap-1 bg-card/60 border border-border/70 p-3 rounded-md shadow-xs">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Badge variant={meta.badgeVariant} className="text-[11px] font-medium">
              {meta.label}
            </Badge>
            {activity.fieldName && (
              <span className="font-mono text-xs font-semibold text-primary">
                {activity.fieldName}
              </span>
            )}
          </div>
          <span className="text-[11px] text-muted-foreground">{formattedDate}</span>
        </div>

        {activity.oldValue !== null && activity.newValue !== null && (
          <div className="flex items-center gap-2 text-xs font-mono bg-muted/40 px-2 py-1 rounded-sm border border-border/40 mt-1">
            <span className="line-through text-muted-foreground">{activity.oldValue || "(empty)"}</span>
            <GoogleIcon name="arrow_forward" className="text-xs text-muted-foreground" />
            <span className="font-bold text-foreground">{activity.newValue}</span>
          </div>
        )}

        <div className="text-xs text-foreground/90 mt-0.5">
          <strong className="text-muted-foreground font-normal">Reason: </strong>
          <span>{activity.reason}</span>
        </div>

        {activity.notes && (
          <div className="text-xs text-muted-foreground italic mt-0.5">
            {activity.notes}
          </div>
        )}

        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-1 pt-1 border-t border-border/40">
          <GoogleIcon name="person" className="text-xs" />
          <span>{activity.performedByName}</span>
        </div>
      </div>
    </div>
  );
}

