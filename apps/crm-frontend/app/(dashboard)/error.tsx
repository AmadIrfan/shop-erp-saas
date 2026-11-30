"use client";

import * as React from "react";
import { showToast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/app-icon";

export interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  React.useEffect(() => {
    showToast.error("Dashboard error encountered", {
      id: "dashboard-error-toast",
      description: error.message || "An unexpected error occurred in the dashboard segment.",
    });
  }, [error]);

  return (
    <div className="rounded-md border border-destructive/30 bg-destructive/5 p-6 flex flex-col items-center justify-center text-center space-y-3">
      <div className="h-10 w-10 rounded-sm bg-destructive/10 text-destructive flex items-center justify-center">
        <AppIcon name="error" className="text-xl" />
      </div>
      <div>
        <h2 className="text-sm font-bold text-foreground">Failed to render dashboard</h2>
        <p className="text-xs text-muted-foreground mt-1 max-w-md">{error.message}</p>
      </div>
      <Button
        size="sm"
        variant="outline"
        onClick={reset}
        className="text-xs h-8 rounded-md cursor-pointer border-border hover:bg-destructive/10 hover:text-destructive"
      >
        <AppIcon name="refresh" className="text-sm mr-1" />
        <span>Try Again</span>
      </Button>
    </div>
  );
}

