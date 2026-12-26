"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CustomSelect } from "@/components/ui/custom-select";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDate } from "@/lib/date-utils";
import {
  INITIAL_STATEMENT_STATE,
  buildStatementPdfQueryUrl,
  toYmdLocal,
  type StatementDialogState,
  type StatementFilterValues,
} from "../types/statement-types";
import type { PosOrderRecord } from "@/features/pos/types";

export type { StatementFilterValues };

export interface CustomerStatementDialogProps {
  isOpen: boolean;
  customerId: string;
  customerName: string;
  invoices: PosOrderRecord[];
  currencySymbol: string;
  apiBase: string;
  canSendWhatsapp: boolean;
  onClose: () => void;
  onSendWhatsappPdf: (filters: StatementFilterValues) => void;
}

export function CustomerStatementDialog({
  isOpen,
  customerId,
  customerName,
  invoices,
  currencySymbol,
  apiBase,
  canSendWhatsapp,
  onClose,
  onSendWhatsappPdf,
}: CustomerStatementDialogProps) {
  const [state, setState] = React.useState<StatementDialogState>(INITIAL_STATEMENT_STATE);

  const applyPreset = (preset: StatementDialogState["datePreset"]) => {
    const now = new Date();
    if (preset === "ALL") {
      setState((p) => ({ ...p, datePreset: preset, startDate: "", endDate: "" }));
    } else if (preset === "THIS_MONTH") {
      setState((p) => ({ ...p, datePreset: preset, startDate: toYmdLocal(new Date(now.getFullYear(), now.getMonth(), 1)), endDate: toYmdLocal(now) }));
    } else if (preset === "LAST_30") {
      setState((p) => ({ ...p, datePreset: preset, startDate: toYmdLocal(new Date(now.getTime() - 29 * 86_400_000)), endDate: toYmdLocal(now) }));
    } else {
      setState((p) => ({ ...p, datePreset: preset }));
    }
  };

  const buildFilters = (): StatementFilterValues => ({
    startDate: state.startDate || undefined,
    endDate: state.endDate || undefined,
    orderIds: state.invoiceMode === "SELECTED" && state.selectedOrderIds.length > 0 ? state.selectedOrderIds : undefined,
    paymentStatus: state.paymentStatus,
    includeItems: state.includeItems,
    includePayments: state.includePayments,
    includeLedger: state.includeLedger,
  });

  const toggleOrder = (id: string) => {
    setState((p) => ({
      ...p,
      selectedOrderIds: p.selectedOrderIds.includes(id)
        ? p.selectedOrderIds.filter((x) => x !== id)
        : [...p.selectedOrderIds, id],
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold">
            <GoogleIcon name="description" className="text-primary text-base" />
            Customer History &amp; Statement — {customerName}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Filter by date range, payment status, or specific invoices to download PDF or send via WhatsApp.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <Label className="text-[11px]">Date Range</Label>
            <OptionButtonGroup
              columns={4}
              value={state.datePreset}
              onChange={(v) => applyPreset(v as typeof state.datePreset)}
              options={[
                { value: "ALL", label: "All Time" },
                { value: "THIS_MONTH", label: "This Month" },
                { value: "LAST_30", label: "30 Days" },
                { value: "CUSTOM", label: "Custom" },
              ]}
            />
          </div>

          {state.datePreset === "CUSTOM" && (
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-[11px]">From Date</Label>
                <Input type="date" value={state.startDate} onChange={(e) => setState((p) => ({ ...p, startDate: e.target.value }))} className="h-8 text-xs font-mono" />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px]">To Date</Label>
                <Input type="date" value={state.endDate} onChange={(e) => setState((p) => ({ ...p, endDate: e.target.value }))} className="h-8 text-xs font-mono" />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[11px]">Payment Status</Label>
              <CustomSelect
                value={state.paymentStatus}
                options={[
                  { value: "ALL", label: "All Invoices" },
                  { value: "PAID", label: "Paid Only" },
                  { value: "UNPAID", label: "Unpaid / Partial" },
                ]}
                onChange={(v) => setState((p) => ({ ...p, paymentStatus: v as "ALL" | "PAID" | "UNPAID" }))}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Invoices Scope</Label>
              <CustomSelect
                value={state.invoiceMode}
                options={[
                  { value: "ALL", label: `All Matching (${invoices.length})` },
                  { value: "SELECTED", label: `Selected Only (${state.selectedOrderIds.length})` },
                ]}
                onChange={(v) => setState((p) => ({ ...p, invoiceMode: v as "ALL" | "SELECTED" }))}
              />
            </div>
          </div>

          {state.invoiceMode === "SELECTED" && (
            <div className="max-h-40 overflow-y-auto border border-border rounded-md p-2 space-y-1 bg-muted/20">
              {invoices.map((inv) => (
                <label key={inv.id} className="flex items-center justify-between gap-2 text-[11px] cursor-pointer py-0.5">
                  <span className="flex items-center gap-2">
                    <input type="checkbox" checked={state.selectedOrderIds.includes(inv.id)} onChange={() => toggleOrder(inv.id)} />
                    <span className="font-mono font-semibold">#{inv.orderNumber}</span>
                    <span className="text-muted-foreground">{formatLocalDate(inv.createdAt)}</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-mono">
                    <Badge variant="outline" className="text-[9px]">{inv.paymentStatus}</Badge>
                    {currencySymbol} {Number(inv.total).toFixed(2)}
                  </span>
                </label>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 p-2.5 rounded-md border border-border bg-muted/20 text-[11px]">
            <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={state.includeItems} onChange={(e) => setState((p) => ({ ...p, includeItems: e.target.checked }))} />Itemized Lines</label>
            <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={state.includePayments} onChange={(e) => setState((p) => ({ ...p, includePayments: e.target.checked }))} />Payment Chunks</label>
            <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={state.includeLedger} onChange={(e) => setState((p) => ({ ...p, includeLedger: e.target.checked }))} />Account Ledger</label>
          </div>
        </div>

        <DialogFooter className="gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Close</Button>
          {canSendWhatsapp && (
            <Button type="button" variant="outline" size="sm" onClick={() => { onSendWhatsappPdf(buildFilters()); onClose(); }}>
              <GoogleIcon name="whatsapp" className="text-sm text-emerald-600" />
              <span>WhatsApp (PDF)</span>
            </Button>
          )}
          <Button type="button" size="sm" onClick={() => window.open(buildStatementPdfQueryUrl(apiBase, customerId, buildFilters()), "_blank")}>
            <GoogleIcon name="picture_as_pdf" className="text-sm" />
            <span>Download / Print PDF</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
