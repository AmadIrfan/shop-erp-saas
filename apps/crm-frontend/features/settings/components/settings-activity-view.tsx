"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { CustomSelect } from "@/components/ui/custom-select";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDateTime } from "@/lib/date-utils";
import type { GlobalActivityItem } from "../actions";

const MODULE_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "CUSTOMER", label: "Customers" },
  { value: "PRODUCT", label: "Products" },
  { value: "CATEGORY", label: "Categories" },
  { value: "SYSTEM", label: "System" },
];

export function SettingsActivityView({ initialActivities }: { initialActivities: GlobalActivityItem[] }) {
  const [state, setState] = React.useState<{ module: string; search: string }>({
    module: "ALL",
    search: "",
  });

  const filtered = React.useMemo(() => {
    const q = state.search.trim().toLowerCase();
    return initialActivities.filter((a) => {
      if (state.module !== "ALL" && a.module !== state.module) return false;
      if (!q) return true;
      return (
        a.entityName.toLowerCase().includes(q) ||
        a.performedByName.toLowerCase().includes(q) ||
        a.actionType.toLowerCase().includes(q) ||
        (a.fieldName || "").toLowerCase().includes(q) ||
        (a.oldValue || "").toLowerCase().includes(q) ||
        (a.newValue || "").toLowerCase().includes(q)
      );
    });
  }, [initialActivities, state.module, state.search]);

  const columns: Array<DataTableColumn<GlobalActivityItem>> = [
    { key: "time", header: "Time", render: (a) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(a.createdAt)}</span> },
    { key: "who", header: "Performed By", render: (a) => <span className="font-medium">{a.performedByName}</span> },
    { key: "module", header: "Module", render: (a) => <Badge variant="outline" className="text-[10px] font-mono">{a.module}</Badge> },
    { key: "entity", header: "Target", render: (a) => <span className="font-semibold truncate max-w-[140px] block">{a.entityName}</span> },
    { key: "action", header: "Action / Field", render: (a) => <span className="font-mono text-[11px]">{a.actionType}{a.fieldName ? ` • ${a.fieldName}` : ""}</span> },
    { key: "prev", header: "Previous", render: (a) => <span className="text-muted-foreground truncate max-w-[140px] block">{a.oldValue || "—"}</span> },
    { key: "next", header: "New / Details", render: (a) => <span className="text-foreground truncate max-w-[180px] block">{a.newValue || a.notes || "—"}</span> },
  ];

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="history" className="text-primary text-base" />
          Global System Activity Log ({filtered.length})
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="w-full sm:w-72">
          <AppSearchBar value={state.search} onChange={(v) => setState((p) => ({ ...p, search: v }))} placeholder="Search user, entity, or change..." />
        </div>
        <div className="w-44">
          <CustomSelect value={state.module} options={MODULE_OPTIONS} searchable={false} onChange={(v) => setState((p) => ({ ...p, module: v }))} />
        </div>
      </div>

      <div className="border border-border rounded-md overflow-hidden">
        <DataTable columns={columns} data={filtered} keyExtractor={(a) => a.id} emptyState={{ icon: "history", title: "No activity recorded yet" }} />
      </div>
    </Card>
  );
}
