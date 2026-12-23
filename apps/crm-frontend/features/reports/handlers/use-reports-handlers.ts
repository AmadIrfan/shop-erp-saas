"use client";

import type React from "react";
import { toast } from "sonner";
import { fetchDailySalesReportAction } from "../actions";
import type { DateRangePreset, ReportsPageState } from "../types";

function formatYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function resolvePresetDates(preset: DateRangePreset): { startDate: string; endDate: string } {
  const now = new Date();
  if (preset === "YESTERDAY") {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    const s = formatYmd(y);
    return { startDate: s, endDate: s };
  }
  if (preset === "LAST_7_DAYS") {
    const s = new Date(now);
    s.setDate(s.getDate() - 6);
    return { startDate: formatYmd(s), endDate: formatYmd(now) };
  }
  if (preset === "THIS_MONTH") {
    const s = new Date(now.getFullYear(), now.getMonth(), 1);
    return { startDate: formatYmd(s), endDate: formatYmd(now) };
  }
  const today = formatYmd(now);
  return { startDate: today, endDate: today };
}

export function useReportsHandlers(
  state: ReportsPageState,
  setState: React.Dispatch<React.SetStateAction<ReportsPageState>>
) {
  const loadReport = async (startDate: string, endDate: string, storeLocationId: string) => {
    setState((p) => ({ ...p, isLoading: true }));
    const res = await fetchDailySalesReportAction({
      startDate,
      endDate,
      storeLocationId: storeLocationId === "ALL" ? undefined : storeLocationId,
    });
    if (!res.success || !res.data) {
      toast.error(res.success ? "Failed to load report" : res.error);
      setState((p) => ({ ...p, isLoading: false }));
      return;
    }
    setState((p) => ({ ...p, isLoading: false, report: res.data! }));
  };

  const handleSelectPreset = async (preset: DateRangePreset) => {
    const { startDate, endDate } = resolvePresetDates(preset);
    setState((p) => ({ ...p, preset, startDate, endDate }));
    await loadReport(startDate, endDate, state.storeLocationId);
  };

  const handleChangeLocation = async (storeLocationId: string) => {
    setState((p) => ({ ...p, storeLocationId }));
    await loadReport(state.startDate, state.endDate, storeLocationId);
  };

  const handleChangeDates = async (startDate: string, endDate: string) => {
    setState((p) => ({ ...p, preset: "CUSTOM", startDate, endDate }));
    if (startDate && endDate && startDate <= endDate) {
      await loadReport(startDate, endDate, state.storeLocationId);
    }
  };

  const handlePrintZReport = () => {
    setState((p) => ({ ...p, tab: "Z_REPORT" }));
    setTimeout(() => window.print(), 150);
  };

  const handlePrintA4Report = () => {
    setState((p) => ({ ...p, tab: "A4_REPORT" }));
    setTimeout(() => window.print(), 150);
  };

  const handleExportCsv = () => {
    const headers = ["Invoice #", "Date", "Customer", "Cashier", "Status", "Payment Status", "Method", "Subtotal", "Tax", "Discount", "Total"];
    const rows = state.report.orders.map((o) => [
      o.orderNumber,
      o.createdAt,
      o.customerName || "Walk-in",
      o.cashierName || "System",
      o.status,
      o.paymentStatus,
      o.paymentMethod,
      o.subtotal,
      o.tax,
      o.discount,
      o.total,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sales-report-${state.startDate}-to-${state.endDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Exported sales ledger CSV");
  };

  return {
    loadReport,
    handleSelectPreset,
    handleChangeLocation,
    handleChangeDates,
    handlePrintZReport,
    handlePrintA4Report,
    handleExportCsv,
  };
}
