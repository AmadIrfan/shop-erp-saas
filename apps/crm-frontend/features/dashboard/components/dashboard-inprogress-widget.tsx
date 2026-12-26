"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { fetchInProgressItemsAction, type DashboardInProgressItem } from "../actions/inprogress";

export interface DashboardInProgressWidgetProps {
  currencySymbol: string;
  lowStockCount: number;
  onNavigate: (route: string) => void;
}

export function DashboardInProgressWidget({
  currencySymbol,
  lowStockCount,
  onNavigate,
}: DashboardInProgressWidgetProps) {
  const [state, setState] = React.useState<{
    isExpanded: boolean;
    isLoading: boolean;
    items: DashboardInProgressItem[];
  }>({ isExpanded: false, isLoading: true, items: [] });

  const handleRefresh = React.useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true }));
    const res = await fetchInProgressItemsAction(currencySymbol, lowStockCount);
    setState((p) => ({
      ...p,
      isLoading: false,
      items: res.success && res.data ? res.data : [],
    }));
  }, [currencySymbol, lowStockCount]);

  React.useEffect(() => {
    let active = true;
    void fetchInProgressItemsAction(currencySymbol, lowStockCount).then((res) => {
      if (!active) return;
      setState((p) => ({
        ...p,
        isLoading: false,
        items: res.success && res.data ? res.data : [],
      }));
    });
    return () => { active = false; };
  }, [currencySymbol, lowStockCount]);

  const count = state.items.length;
  if (state.isLoading || count === 0) return null;

  return (
    <div className="fixed bottom-3 left-3 z-40">
      {!state.isExpanded ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setState((p) => ({ ...p, isExpanded: true }))}
          className="shadow-md bg-card border-border gap-2 h-8 px-3"
        >
          <span className={`h-2 w-2 rounded-full ${count > 0 ? "bg-amber-500 animate-pulse" : "bg-emerald-500"}`} />
          <span className="text-xs font-semibold">Progress &amp; Events ({count})</span>
          <GoogleIcon name="expand_less" className="text-sm text-muted-foreground" />
        </Button>
      ) : (
        <Card className="w-80 bg-card border-border shadow-lg rounded-md overflow-hidden">
          <div className="px-3 py-2 border-b border-border flex items-center justify-between bg-muted/30">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${count > 0 ? "bg-amber-500 animate-pulse" : "bg-emerald-500"}`} />
              <span className="text-xs font-bold text-foreground">Progress &amp; Events ({count})</span>
            </div>
            <div className="flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" onClick={() => void handleRefresh()} className="h-6 w-6" title="Refresh">
                <GoogleIcon name="refresh" className="text-xs" />
              </Button>
              <Button type="button" variant="ghost" size="icon" onClick={() => setState((p) => ({ ...p, isExpanded: false }))} className="h-6 w-6" title="Minimize">
                <GoogleIcon name="expand_more" className="text-sm" />
              </Button>
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-border/50">
            {state.isLoading ? (
              <div className="p-3 space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-10 rounded-sm bg-muted/60 animate-pulse" />
                ))}
              </div>
            ) : count === 0 ? (
              <div className="p-4 text-center text-xs text-muted-foreground">
                No held bills, pending collections, or low-stock alerts.
              </div>
            ) : (
              state.items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigate(item.route)}
                  className="px-3 py-2 hover:bg-muted/40 cursor-pointer flex items-start justify-between gap-2 transition-colors"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <DynamicIcon name={item.icon} className="text-sm text-primary mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{item.title}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{item.subtitle}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-mono shrink-0">
                    {item.badge}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
