"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import type { DailySalesReportPayload } from "../types";
import type { PosStoreInfo } from "@/features/pos/types";

export interface ReportsZPrintableProps {
  report: DailySalesReportPayload;
  store: PosStoreInfo | null;
  selectedLocationName: string;
}

export function ReportsZPrintable({
  report,
  store,
  selectedLocationName,
}: ReportsZPrintableProps) {
  const sym = store?.currencySymbol || "Rs";
  const fmt = (v: string | number) => `${sym} ${Number(v || 0).toFixed(2)}`;
  const { summary, paymentBreakdown, cashierBreakdown } = report;

  return (
    <Card className="p-4 bg-card border-border rounded-md max-w-md mx-auto font-mono text-xs space-y-3 print:border-none print:shadow-none print:p-0">
      <div className="text-center border-b border-dashed border-border pb-2.5 space-y-0.5">
        <h2 className="text-sm font-bold uppercase">{store?.storeName || "Store Z-Report"}</h2>
        {store?.phone && <p className="text-[10px] text-muted-foreground">Tel: {store.phone}</p>}
        <p className="text-[11px] font-bold pt-1">END-OF-DAY Z-REPORT</p>
        <p className="text-[10px] text-muted-foreground">
          Period: {report.startDate} to {report.endDate} • {selectedLocationName}
        </p>
      </div>

      <div className="space-y-1 border-b border-dashed border-border pb-2.5">
        <div className="flex justify-between"><span>Gross Sales</span><span>{fmt(summary.grossSales)}</span></div>
        <div className="flex justify-between"><span>Discounts</span><span>-{fmt(summary.totalDiscount)}</span></div>
        <div className="flex justify-between"><span>Tax Collected</span><span>{fmt(summary.totalTax)}</span></div>
        <div className="flex justify-between font-bold text-sm pt-1 border-t border-border/50">
          <span>NET COLLECTED</span><span>{fmt(summary.netCollectedRevenue)}</span>
        </div>
      </div>

      <div className="space-y-1 border-b border-dashed border-border pb-2.5">
        <p className="font-bold uppercase text-[10px] text-muted-foreground">Tender Reconciliation</p>
        {paymentBreakdown.map((pm) => (
          <div key={pm.code} className="flex justify-between">
            <span>{pm.displayName} ({pm.count})</span>
            <span>{fmt(pm.amount)}</span>
          </div>
        ))}
      </div>

      <div className="space-y-1 border-b border-dashed border-border pb-2.5">
        <p className="font-bold uppercase text-[10px] text-muted-foreground">Order &amp; Audit Summary</p>
        <div className="flex justify-between"><span>Paid Bills</span><span>{summary.paidOrdersCount}</span></div>
        <div className="flex justify-between"><span>Unpaid / Credit ({summary.unpaidOrdersCount})</span><span>{fmt(summary.unpaidTotal)}</span></div>
        <div className="flex justify-between"><span>Voided / Cancelled ({summary.voidedOrdersCount})</span><span>{fmt(summary.voidedTotal)}</span></div>
        <div className="flex justify-between"><span>Total Items Sold</span><span>{summary.totalItemsSold}</span></div>
      </div>

      {cashierBreakdown.length > 0 && (
        <div className="space-y-1 border-b border-dashed border-border pb-2.5">
          <p className="font-bold uppercase text-[10px] text-muted-foreground">Cashier Summary</p>
          {cashierBreakdown.map((c) => (
            <div key={c.cashierName} className="flex justify-between">
              <span>{c.cashierName} ({c.ordersCount})</span>
              <span>{fmt(c.totalAmount)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="pt-2 text-center text-[10px] text-muted-foreground space-y-4">
        <p>Generated on {new Date().toLocaleString()}</p>
        <div className="border-t border-dashed border-border pt-1">Manager / Cashier Signature</div>
      </div>
    </Card>
  );
}
