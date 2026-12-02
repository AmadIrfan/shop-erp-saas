"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";

interface PermissionRow {
  module: string;
  owner: string;
  manager: string;
  cashier: string;
}

const PERMISSION_MATRIX: PermissionRow[] = [
  { module: "POS Terminal & Invoices", owner: "Full Access", manager: "Full Access", cashier: "Create & Hold" },
  { module: "Orders & Voiding", owner: "View & Void", manager: "View & Void", cashier: "View Only" },
  { module: "Order Collection", owner: "Full Access", manager: "Full Access", cashier: "Collect & Deliver" },
  { module: "Products & Stock", owner: "Full Access", manager: "Create & Edit", cashier: "Read Only" },
  { module: "Customers Directory", owner: "Full Access", manager: "Full Access", cashier: "Create & Link" },
  { module: "Users, Roles & Settings", owner: "Full Access", manager: "Store & Print", cashier: "My Profile Only" },
];

export function SettingsPermissionsView() {
  const columns: Array<DataTableColumn<PermissionRow>> = [
    { key: "module", header: "Module", render: (r) => <span className="font-semibold">{r.module}</span> },
    { key: "owner", header: "Owner", render: (r) => <Badge variant="secondary" className="text-[10px]">{r.owner}</Badge> },
    { key: "manager", header: "Manager", render: (r) => <Badge variant="outline" className="text-[10px]">{r.manager}</Badge> },
    { key: "cashier", header: "Cashier", render: (r) => <Badge variant="outline" className="text-[10px]">{r.cashier}</Badge> },
  ];

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-3">
      <div className="border-b border-border/60 pb-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="admin_panel_settings" className="text-primary text-base" />
          Roles &amp; Permissions Matrix
        </span>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Baseline role access matrix across store modules (ready for custom per-user permission overrides).
        </p>
      </div>

      <DataTable columns={columns} data={PERMISSION_MATRIX} keyExtractor={(r) => r.module} />
    </Card>
  );
}
