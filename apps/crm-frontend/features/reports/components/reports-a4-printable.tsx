"use client";

import React from "react";
import type { DailySalesReportPayload } from "../types";
import type { PosStoreInfo } from "@/features/pos/types";

export interface ReportsA4PrintableProps {
  report: DailySalesReportPayload;
  store: PosStoreInfo | null;
  selectedLocationName: string;
}

export function ReportsA4Printable({ report, store, selectedLocationName }: ReportsA4PrintableProps) {
  const sym = store?.currencySymbol || "Rs";
  const s = report.summary;
  const fmt = (v: string | number) => `${sym} ${Number(v || 0).toFixed(2)}`;

  return (
    <div className="max-w-3xl mx-auto bg-white text-black p-6 border border-border rounded-md print:border-none print:p-0 space-y-5 text-xs">
      <div className="flex items-start justify-between border-b border-gray-300 pb-3">
        <div>
          <h2 className="text-lg font-bold">{store?.storeName || "Shop CRM"}</h2>
          <p className="text-[11px] text-gray-600">Executive Sales &amp; Tax Report</p>
          {store?.phone && <p className="text-[11px] text-gray-600">Tel: {store.phone}</p>}
        </div>
        <div className="text-right font-mono text-[11px]">
          <p className="font-bold text-sm">EXECUTIVE SALES REPORT</p>
          <p>Period: {report.startDate} to {report.endDate}</p>
          <p>Branch: {selectedLocationName}</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="border border-gray-300 p-2.5 rounded-sm">
          <p className="text-[10px] uppercase text-gray-500">Net Collected</p>
          <p className="text-sm font-bold font-mono">{fmt(s.netCollectedRevenue)}</p>
        </div>
        <div className="border border-gray-300 p-2.5 rounded-sm">
          <p className="text-[10px] uppercase text-gray-500">Gross Sales</p>
          <p className="text-sm font-bold font-mono">{fmt(s.grossSales)}</p>
        </div>
        <div className="border border-gray-300 p-2.5 rounded-sm">
          <p className="text-[10px] uppercase text-gray-500">Total Tax / Disc</p>
          <p className="text-sm font-bold font-mono">{fmt(s.totalTax)} / {fmt(s.totalDiscount)}</p>
        </div>
        <div className="border border-gray-300 p-2.5 rounded-sm">
          <p className="text-[10px] uppercase text-gray-500">Unpaid / Avg Ticket</p>
          <p className="text-sm font-bold font-mono">{fmt(s.unpaidTotal)} / {fmt(s.averageOrderValue)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <h3 className="font-bold uppercase text-[11px] border-b border-gray-300 pb-1 mb-1.5">Payment Tenders</h3>
          <table className="w-full text-[11px]">
            <tbody>
              {report.paymentBreakdown.map((p) => (
                <tr key={p.code} className="border-b border-gray-100">
                  <td className="py-1">{p.displayName} ({p.count})</td>
                  <td className="py-1 text-right font-mono">{fmt(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h3 className="font-bold uppercase text-[11px] border-b border-gray-300 pb-1 mb-1.5">Cashier Summary</h3>
          <table className="w-full text-[11px]">
            <tbody>
              {report.cashierBreakdown.map((c) => (
                <tr key={c.cashierName} className="border-b border-gray-100">
                  <td className="py-1">{c.cashierName} ({c.ordersCount} orders)</td>
                  <td className="py-1 text-right font-mono">{fmt(c.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className="font-bold uppercase text-[11px] border-b border-gray-300 pb-1 mb-1.5">Top Selling Products</h3>
        <table className="w-full text-[11px]">
          <thead>
            <tr className="border-b border-gray-300 text-left text-gray-600">
              <th className="py-1">Product</th>
              <th className="py-1 text-right">Qty</th>
              <th className="py-1 text-right">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {report.topProducts.slice(0, 15).map((tp) => (
              <tr key={tp.productName} className="border-b border-gray-100">
                <td className="py-1">{tp.productName}</td>
                <td className="py-1 text-right font-mono">{tp.quantity} {tp.unitSymbol}</td>
                <td className="py-1 text-right font-mono">{fmt(tp.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
