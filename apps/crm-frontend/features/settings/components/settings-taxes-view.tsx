"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useTaxesCurrenciesHandlers } from "../handlers/use-taxes-currencies-handlers";
import { SettingsTaxDialog } from "./settings-tax-dialog";
import type { CurrencyConfigItem, TaxesCurrenciesState, TaxRuleItem } from "../types/finance-config.types";

export interface SettingsTaxesViewProps {
  initialTaxRules: TaxRuleItem[];
  initialCurrencies: CurrencyConfigItem[];
}

export function SettingsTaxesView({ initialTaxRules, initialCurrencies }: SettingsTaxesViewProps) {
  const [state, setState] = React.useState<TaxesCurrenciesState>({
    taxRules: initialTaxRules,
    currencies: initialCurrencies,
    isTaxDialogOpen: false,
    editingTax: null,
    isLoading: false,
  });

  const handlers = useTaxesCurrenciesHandlers(setState);

  const taxColumns: Array<DataTableColumn<TaxRuleItem>> = [
    { key: "name", header: "Tax Name", render: (t) => <span className="font-semibold">{t.name}</span> },
    { key: "rate", header: "Rate (%)", align: "right", render: (t) => <span className="font-mono font-semibold">{Number(t.rate).toFixed(2)}%</span> },
    { key: "mode", header: "Mode", render: (t) => (
      <Button type="button" variant="outline" size="sm" onClick={() => void handlers.handleToggleTaxMode(t)} title="Click to switch Included / Excluded">
        {t.isInclusive ? "Included" : "Excluded"}
      </Button>
    ) },
    { key: "default", header: "Status", render: (t) => t.isDefault ? <Badge variant="secondary" className="text-[10px]">Default</Badge> : <span className="text-xs text-muted-foreground">Optional</span> },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (t) => (
        <div className="inline-flex items-center gap-1">
          {!t.isDefault && (
            <Button type="button" variant="outline" size="sm" onClick={() => void handlers.handleSetDefaultTax(t)}>Set Default</Button>
          )}
          <Button type="button" variant="ghost" size="sm" onClick={() => handlers.handleEditTax(t)}><GoogleIcon name="edit" className="text-sm" /></Button>
          {!t.isDefault && (
            <Button type="button" variant="ghost" size="sm" onClick={() => void handlers.handleDeleteTax(t)} className="text-destructive"><GoogleIcon name="delete" className="text-sm" /></Button>
          )}
        </div>
      ),
    },
  ];

  const currencyColumns: Array<DataTableColumn<CurrencyConfigItem>> = [
    { key: "code", header: "Code", render: (c) => <span className="font-mono font-bold">{c.code}</span> },
    { key: "name", header: "Currency", render: (c) => <span>{c.name} ({c.symbol})</span> },
    { key: "format", header: "Format", render: (c) => <span className="font-mono text-[11px] text-muted-foreground">{c.symbolPlacement} • {c.decimalPlaces} dec</span> },
    {
      key: "status",
      header: "State",
      render: (c) => (
        <div className="flex items-center gap-1">
          {c.isDefault && <Badge variant="secondary" className="text-[10px]">Default</Badge>}
          <Badge variant={c.isEnabled ? "outline" : "destructive"} className="text-[10px]">{c.isEnabled ? "Enabled" : "Disabled"}</Badge>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (c) => (
        <div className="inline-flex items-center gap-1">
          {!c.isDefault && (
            <Button type="button" variant="outline" size="sm" onClick={() => void handlers.handleSetDefaultCurrency(c)}>Set Default</Button>
          )}
          {!c.isDefault && (
            <Button type="button" variant="ghost" size="sm" onClick={() => void handlers.handleToggleCurrency(c)}>
              {c.isEnabled ? "Disable" : "Enable"}
            </Button>
          )}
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
              <GoogleIcon name="calculate" className="text-base text-primary" />
              Tax Rules (VAT / GST)
              <Badge variant="outline" className="text-[10px] font-mono">Alt+T</Badge>
            </h2>
            <p className="text-xs text-muted-foreground">Configure default and optional tax rates applied on POS &amp; invoices.</p>
          </div>
          <Button type="button" size="sm" onClick={handlers.handleOpenNewTax}>
            <GoogleIcon name="add" className="text-sm" />
            <span>Add Tax Rule</span>
          </Button>
        </div>
        <DataTable columns={taxColumns} data={state.taxRules} keyExtractor={(t) => t.id} isLoading={state.isLoading} emptyState={{ icon: "calculate", title: "No tax rules configured" }} />
      </Card>

      <Card className="bg-card border-border rounded-md overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-border/60">
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <GoogleIcon name="payments" className="text-base text-primary" />
            Store Currencies
          </h2>
          <p className="text-xs text-muted-foreground">Enable currencies and switch the active default store currency.</p>
        </div>
        <DataTable columns={currencyColumns} data={state.currencies} keyExtractor={(c) => c.id} isLoading={state.isLoading} emptyState={{ icon: "payments", title: "No currencies found" }} />
      </Card>

      <SettingsTaxDialog isOpen={state.isTaxDialogOpen} editingTax={state.editingTax} onClose={handlers.handleCloseTax} onSubmit={handlers.handleSaveTax} />
    </div>
  );
}
