"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { usePaymentMethodsHandlers } from "../handlers/use-payment-methods-handlers";
import { SettingsPaymentDialog } from "./settings-payment-dialog";
import type { PaymentMethodConfigItem, PaymentMethodsState } from "../types/finance-config.types";

export interface SettingsPaymentsViewProps {
  initialMethods: PaymentMethodConfigItem[];
}

export function SettingsPaymentsView({ initialMethods }: SettingsPaymentsViewProps) {
  const [state, setState] = React.useState<PaymentMethodsState>({
    methods: initialMethods,
    isDialogOpen: false,
    editingMethod: null,
    isLoading: false,
  });

  const handlers = usePaymentMethodsHandlers(setState);

  const columns: Array<DataTableColumn<PaymentMethodConfigItem>> = [
    {
      key: "name",
      header: "Payment Tender",
      render: (m) => (
        <div className="flex items-center gap-2">
          <DynamicIcon name={m.icon || "payments"} className="text-base text-primary" />
          <span className="font-semibold">{m.displayName}</span>
        </div>
      ),
    },
    { key: "code", header: "Code", render: (m) => <span className="font-mono text-xs">{m.code}</span> },
    { key: "ref", header: "Transaction ID", render: (m) => <Badge variant={m.requiresReference ? "secondary" : "outline"} className="text-[10px]">{m.requiresReference ? "Required" : "Optional"}</Badge> },
    { key: "change", header: "Cash Change", render: (m) => <span className="text-xs text-muted-foreground">{m.allowsChange ? "Allowed" : "Exact"}</span> },
    { key: "order", header: "Order", align: "right", render: (m) => <span className="font-mono text-xs">{m.displayOrder}</span> },
    { key: "status", header: "Status", render: (m) => <Badge variant={m.isEnabled ? "secondary" : "destructive"} className="text-[10px]">{m.isEnabled ? "Enabled" : "Disabled"}</Badge> },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (m) => (
        <div className="inline-flex items-center gap-1">
          <Button type="button" variant="outline" size="sm" onClick={() => void handlers.handleToggle(m)}>
            {m.isEnabled ? "Disable" : "Enable"}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => handlers.handleEdit(m)}>
            <GoogleIcon name="edit" className="text-sm" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-3">
      <Card className="bg-card border-border rounded-md overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-border/60 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="payments" className="text-base text-primary" />
              Payment Methods Registry
              <Badge variant="outline" className="text-[10px] font-mono">Alt+P</Badge>
            </h2>
            <p className="text-xs text-muted-foreground">Enable tenders, configure Transaction ID requirements, and set POS checkout display order.</p>
          </div>
          <Button type="button" size="sm" onClick={handlers.handleOpenNew}>
            <GoogleIcon name="add" className="text-sm" />
            <span>Add Payment Method</span>
          </Button>
        </div>
        <DataTable columns={columns} data={state.methods} keyExtractor={(m) => m.id} isLoading={state.isLoading} emptyState={{ icon: "payments", title: "No payment methods configured" }} />
      </Card>

      <SettingsPaymentDialog isOpen={state.isDialogOpen} editingMethod={state.editingMethod} onClose={handlers.handleClose} onSubmit={handlers.handleSave} />
    </div>
  );
}
