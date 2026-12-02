"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SearchInput } from "@/components/ui/search-input";
import { FilterPopover } from "@/components/ui/filter-popover";
import { CustomSelect } from "@/components/ui/custom-select";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import { SEVERITY_FILTER_OPTIONS } from "../constants";
import { useLowStockHandlers } from "../handlers/use-low-stock-handlers";
import { LowStockKpiStrip } from "./low-stock-kpi-strip";
import { LowStockRestockDialog } from "./low-stock-restock-dialog";
import { LowStockTransferDialog } from "./low-stock-transfer-dialog";
import type { LowStockPageState, LowStockProductItem, LowStockReportPayload } from "../types";
import type { AuditReasonItem } from "@/features/products/types";

export interface LowStockPageViewProps {
  initialReport: LowStockReportPayload;
  auditReasons: AuditReasonItem[];
  currencySymbol: string;
  performedBy: { id?: string; name: string; email?: string };
}

export function LowStockPageView({
  initialReport,
  auditReasons,
  currencySymbol,
  performedBy,
}: LowStockPageViewProps) {
  const router = useRouter();
  const [state, setState] = React.useState<LowStockPageState>({
    report: initialReport,
    searchQuery: "",
    severityFilter: "ALL",
    categoryFilter: "ALL",
    locationFilter: "ALL",
    isLoading: false,
    restockProduct: null,
    transferProduct: null,
  });

  const handlers = useLowStockHandlers(setState, performedBy);

  const categoryOptions = useMemo(() => {
    const names = Array.from(new Set(state.report.products.map((p) => p.categoryName).filter(Boolean))) as string[];
    return [{ value: "ALL", label: "All Categories" }, ...names.map((n) => ({ value: n, label: n }))];
  }, [state.report.products]);

  const locationOptions = useMemo(
    () => [
      { value: "ALL", label: "All Locations" },
      ...state.report.locations.map((l) => ({ value: l.id, label: `${l.name} (${l.type})` })),
    ],
    [state.report.locations]
  );

  const filteredProducts = useMemo(() => {
    const q = state.searchQuery.trim().toLowerCase();
    return state.report.products.filter((p) => {
      if (state.severityFilter === "OUT_OF_STOCK" && p.stockQuantity > 0) return false;
      if (state.severityFilter === "LOW_ONLY" && p.stockQuantity <= 0) return false;
      if (state.categoryFilter !== "ALL" && p.categoryName !== state.categoryFilter) return false;
      if (state.locationFilter !== "ALL") {
        const locQty = p.locationStocks.find((ls) => ls.locationId === state.locationFilter)?.quantity ?? 0;
        if (locQty > p.minStockThreshold) return false;
      }
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.barcode || "").toLowerCase().includes(q);
    });
  }, [state.report.products, state.searchQuery, state.severityFilter, state.categoryFilter, state.locationFilter]);

  const activeFilterCount =
    (state.severityFilter !== "ALL" ? 1 : 0) +
    (state.categoryFilter !== "ALL" ? 1 : 0) +
    (state.locationFilter !== "ALL" ? 1 : 0);

  const columns: Array<DataTableColumn<LowStockProductItem>> = [
    {
      key: "product",
      header: "Product & SKU",
      render: (p) => (
        <div>
          <Button type="button" variant="ghost" size="sm" onClick={() => router.push(ROUTES.PRODUCT_DETAILS(p.id))} className="h-auto p-0 font-semibold text-foreground hover:text-primary">
            {p.name}
          </Button>
          <p className="text-[11px] font-mono text-muted-foreground">{p.sku}{p.categoryName ? ` • ${p.categoryName}` : ""}</p>
        </div>
      ),
    },
    {
      key: "stock",
      header: "Total vs Reorder",
      render: (p) => (
        <div className="flex items-center gap-1.5">
          <Badge variant={p.stockQuantity <= 0 ? "destructive" : "secondary"} className="font-mono text-[10px]">
            {p.stockQuantity} / {p.minStockThreshold} {p.unitSymbol}
          </Badge>
          {p.deficit > 0 && <span className="text-[10px] font-mono text-destructive">(-{p.deficit})</span>}
        </div>
      ),
    },
    {
      key: "locations",
      header: "Store / Warehouse Breakdown",
      render: (p) => (
        <div className="flex flex-wrap gap-1">
          {p.locationStocks.map((ls) => (
            <Badge key={ls.locationId} variant={ls.quantity <= p.minStockThreshold ? "outline" : "secondary"} className="text-[10px] font-mono">
              {ls.locationName}: {ls.quantity}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: "supplier",
      header: "Supplier & Cost",
      render: (p) => (
        <div className="text-[11px]">
          <p className="truncate max-w-[140px]">{p.supplierName || "—"}</p>
          <p className="font-mono text-muted-foreground">{currencySymbol} {Number(p.costPrice || p.price).toFixed(2)}</p>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (p) => (
        <div className="flex items-center justify-end gap-1">
          <Button type="button" size="sm" onClick={() => handlers.handleOpenRestock(p)}>
            <GoogleIcon name="add_circle" className="text-sm" />
            <span>Restock</span>
          </Button>
          {state.report.locations.length > 1 && (
            <Button type="button" variant="outline" size="sm" onClick={() => handlers.handleOpenTransfer(p)}>
              <GoogleIcon name="sync_alt" className="text-sm" />
              <span>Transfer</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2">
        <div className="flex items-center gap-2.5">
          <PageBackButton href={ROUTES.DASHBOARD} label="Back" />
          <GoogleIcon name="warning" className="text-base text-amber-600" />
          <h1 className="text-sm font-bold text-foreground">Low Stock Alerts &amp; Warehouse Restock</h1>
          <Badge variant="outline" className="text-[10px] font-mono">Alt+L</Badge>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => void handlers.reloadReport()} disabled={state.isLoading}>
          <GoogleIcon name="refresh" className="text-sm" />
          <span>Refresh</span>
        </Button>
      </div>

      <LowStockKpiStrip summary={state.report.summary} currencySymbol={currencySymbol} />

      <Card className="bg-card border-border rounded-md overflow-hidden">
        <div className="p-2.5 border-b border-border/60 flex flex-wrap items-center justify-between gap-2">
          <div className="w-full sm:w-72">
            <SearchInput value={state.searchQuery} onChange={(v) => setState((p) => ({ ...p, searchQuery: v }))} placeholder="Search product, SKU, barcode..." />
          </div>
          <FilterPopover
            activeCount={activeFilterCount}
            onReset={() => setState((p) => ({ ...p, severityFilter: "ALL", categoryFilter: "ALL", locationFilter: "ALL" }))}
            align="end"
          >
            <div className="space-y-2.5">
              <CustomSelect label="Alert Severity" value={state.severityFilter} options={SEVERITY_FILTER_OPTIONS} onChange={(v) => setState((p) => ({ ...p, severityFilter: v as LowStockPageState["severityFilter"] }))} />
              <CustomSelect label="Category" value={state.categoryFilter} options={categoryOptions} onChange={(v) => setState((p) => ({ ...p, categoryFilter: v }))} />
              <CustomSelect label="Location" value={state.locationFilter} options={locationOptions} onChange={(v) => setState((p) => ({ ...p, locationFilter: v }))} />
            </div>
          </FilterPopover>
        </div>
        <DataTable
          columns={columns}
          data={filteredProducts}
          keyExtractor={(p) => p.id}
          isLoading={state.isLoading}
          emptyState={{ icon: "check_circle", title: "All inventory levels healthy", description: "No products are currently at or below their reorder threshold." }}
        />
      </Card>

      <LowStockRestockDialog product={state.restockProduct} locations={state.report.locations} auditReasons={auditReasons} onClose={handlers.handleCloseRestock} onSubmit={handlers.handleSubmitRestock} />
      <LowStockTransferDialog product={state.transferProduct} locations={state.report.locations} auditReasons={auditReasons} onClose={handlers.handleCloseTransfer} onSubmit={handlers.handleSubmitTransfer} />
    </div>
  );
}
