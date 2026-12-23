"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { CustomSelect } from "@/components/ui/custom-select";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { formatLocalDateTime } from "@/lib/date-utils";
import { ROUTES } from "@/lib/routes";
import { DATE_PRESET_OPTIONS, REPORT_TAB_OPTIONS } from "../constants";
import { useReportsHandlers } from "../handlers/use-reports-handlers";
import { ReportsKpiStrip } from "./reports-kpi-strip";
import { ReportsPaymentBreakdown } from "./reports-payment-breakdown";
import { ReportsChartsGrid } from "./reports-charts-grid";
import { ReportsZPrintable } from "./reports-z-printable";
import { ReportsA4Printable } from "./reports-a4-printable";
import type { DailySalesReportPayload, ReportOrderItem, ReportsPageState, TopProductReportItem } from "../types";
import type { PosStoreInfo } from "@/features/pos/types";

export interface ReportsPageViewProps {
  initialReport: DailySalesReportPayload;
  store: PosStoreInfo | null;
}

export function ReportsPageView({ initialReport, store }: ReportsPageViewProps) {
  const router = useRouter();
  const [state, setState] = React.useState<ReportsPageState>({
    report: initialReport,
    preset: "TODAY",
    startDate: initialReport.startDate,
    endDate: initialReport.endDate,
    storeLocationId: "ALL",
    tab: "ORDERS",
    isLoading: false,
  });

  const handlers = useReportsHandlers(state, setState);
  const sym = store?.currencySymbol || "Rs";

  const locationOptions = useMemo(
    () => [
      { value: "ALL", label: "All Stores / Locations" },
      ...state.report.locations.map((l) => ({ value: l.id, label: `${l.name} (${l.type})` })),
    ],
    [state.report.locations]
  );

  const selectedLocationName =
    state.storeLocationId === "ALL"
      ? "All Locations"
      : state.report.locations.find((l) => l.id === state.storeLocationId)?.name || "All Locations";

  const orderColumns: Array<DataTableColumn<ReportOrderItem>> = [
    { key: "orderNumber", header: "Invoice #", render: (o) => <Button type="button" variant="ghost" size="sm" onClick={() => router.push(ROUTES.ORDER_DETAILS(o.id))} className="h-auto p-0 font-mono font-bold text-primary">{o.orderNumber}</Button> },
    { key: "time", header: "Time", render: (o) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(o.createdAt)}</span> },
    { key: "customer", header: "Customer", render: (o) => <span className="text-xs">{o.customerName || "Walk-in"}</span> },
    { key: "cashier", header: "Cashier", render: (o) => <span className="text-xs text-muted-foreground">{o.cashierName || "System"}</span> },
    { key: "payment", header: "Payment", render: (o) => <div className="flex items-center gap-1.5"><Badge variant={o.paymentStatus === "PAID" ? "secondary" : "destructive"} className="text-[10px]">{o.paymentStatus}</Badge><span className="font-mono text-[11px]">{o.paymentMethod}</span></div> },
    { key: "total", header: "Total", align: "right", render: (o) => <span className="font-mono font-semibold tabular-nums">{sym} {Number(o.total).toFixed(2)}</span> },
  ];

  const topProductColumns: Array<DataTableColumn<TopProductReportItem>> = [
    { key: "name", header: "Product", render: (p) => <span className="font-medium">{p.productName}</span> },
    { key: "qty", header: "Qty Sold", align: "right", render: (p) => <span className="font-mono">{p.quantity} {p.unitSymbol}</span> },
    { key: "rev", header: "Revenue", align: "right", render: (p) => <span className="font-mono font-semibold tabular-nums">{sym} {p.revenue.toFixed(2)}</span> },
  ];

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2 print:hidden">
        <div className="flex items-center gap-2.5">
          <PageBackButton href={ROUTES.DASHBOARD} label="Back" />
          <GoogleIcon name="analytics" className="text-base text-primary" />
          <h1 className="text-sm font-bold text-foreground">Daily Sales &amp; End-of-Day Z-Report</h1>
          <Badge variant="outline" className="text-[10px] font-mono">Alt+Z</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.SETTINGS_REPORT_SCHEDULE)}>
            <GoogleIcon name="schedule_send" className="text-sm" />
            <span>Schedule Report</span>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handlers.handleExportCsv}>
            <GoogleIcon name="download" className="text-sm" />
            <span>Export CSV</span>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handlers.handlePrintA4Report}>
            <GoogleIcon name="description" className="text-sm" />
            <span>Print A4 Report</span>
          </Button>
          <Button type="button" size="sm" onClick={handlers.handlePrintZReport}>
            <GoogleIcon name="print" className="text-sm" />
            <span>Print Z-Report</span>
          </Button>
        </div>
      </div>

      <Card className="p-2.5 bg-card border-border rounded-md flex flex-wrap items-center justify-between gap-2 print:hidden">
        <div className="w-full sm:w-auto">
          <OptionButtonGroup
            value={state.preset === "CUSTOM" ? "TODAY" : state.preset}
            options={DATE_PRESET_OPTIONS}
            columns={4}
            onChange={(v) => void handlers.handleSelectPreset(v)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input type="date" value={state.startDate} onChange={(e) => void handlers.handleChangeDates(e.target.value, state.endDate)} className="h-8 w-36 text-xs font-mono" />
          <span className="text-xs text-muted-foreground">to</span>
          <Input type="date" value={state.endDate} onChange={(e) => void handlers.handleChangeDates(state.startDate, e.target.value)} className="h-8 w-36 text-xs font-mono" />
          <div className="w-48">
            <CustomSelect value={state.storeLocationId} options={locationOptions} onChange={(v) => void handlers.handleChangeLocation(v)} />
          </div>
        </div>
      </Card>

      <div className="space-y-2.5 print:hidden">
        <ReportsKpiStrip summary={state.report.summary} currencySymbol={sym} />
        <ReportsChartsGrid
          trend={state.report.trend}
          paymentBreakdown={state.report.paymentBreakdown}
          topProducts={state.report.topProducts}
          cashierBreakdown={state.report.cashierBreakdown}
          currencySymbol={sym}
        />
        <ReportsPaymentBreakdown
          items={state.report.paymentBreakdown}
          currencySymbol={sym}
          totalCollected={Number(state.report.summary.netCollectedRevenue) || 0}
        />
      </div>

      <Card className="bg-card border-border rounded-md overflow-hidden print:border-none print:shadow-none">
        <div className="px-3 py-2 border-b border-border/60 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="w-full sm:w-auto">
            <OptionButtonGroup value={state.tab} options={REPORT_TAB_OPTIONS} columns={4} onChange={(v) => setState((p) => ({ ...p, tab: v }))} />
          </div>
          <span className="text-[11px] font-mono text-muted-foreground">
            {state.report.orders.length} order(s) • {state.report.startDate} to {state.report.endDate}
          </span>
        </div>

        {state.tab === "ORDERS" && (
          <DataTable
            columns={orderColumns}
            data={state.report.orders}
            keyExtractor={(o) => o.id}
            isLoading={state.isLoading}
            emptyState={{ icon: "receipt_long", title: "No orders in selected date range" }}
          />
        )}
        {state.tab === "TOP_PRODUCTS" && (
          <DataTable
            columns={topProductColumns}
            data={state.report.topProducts}
            keyExtractor={(p) => p.productName}
            isLoading={state.isLoading}
            emptyState={{ icon: "inventory_2", title: "No product sales recorded" }}
          />
        )}
        {state.tab === "Z_REPORT" && (
          <div className="p-4 print:p-0">
            <ReportsZPrintable report={state.report} store={store} selectedLocationName={selectedLocationName} />
          </div>
        )}
        {state.tab === "A4_REPORT" && (
          <div className="p-4 print:p-0">
            <ReportsA4Printable report={state.report} store={store} selectedLocationName={selectedLocationName} />
          </div>
        )}
      </Card>
    </div>
  );
}
