"use client";

import React from "react";
import { formatLocalDateTime } from "@/lib/date-utils";
import type { PosOrderRecord } from "@/features/pos/types";

export interface InvoicePaymentsTableProps {
  payments: PosOrderRecord["payments"];
  fallbackMethod: string;
  currencySymbol: string;
}

export function InvoicePaymentsTable({
  payments,
  fallbackMethod,
  currencySymbol,
}: InvoicePaymentsTableProps) {
  if (!payments || payments.length === 0) {
    return (
      <p className="text-xs text-muted-foreground font-mono">
        {fallbackMethod} • No recorded payment chunks yet.
      </p>
    );
  }

  return (
    <div className="border border-border rounded-md overflow-x-auto">
      <table className="w-full text-[11px]">
        <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase text-[10px]">
          <tr>
            <th className="py-1.5 px-2 text-left">#</th>
            <th className="py-1.5 px-2 text-left">Date</th>
            <th className="py-1.5 px-2 text-left">Method</th>
            <th className="py-1.5 px-2 text-right">Amount</th>
            <th className="py-1.5 px-2 text-right">Remaining</th>
            <th className="py-1.5 px-2 text-left">Collected By</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {payments.map((p, idx) => (
            <tr key={p.id || idx} className="hover:bg-muted/20">
              <td className="py-1.5 px-2 font-mono font-bold text-muted-foreground">
                #{p.installmentNumber || idx + 1}
              </td>
              <td className="py-1.5 px-2 font-mono text-muted-foreground whitespace-nowrap">
                {p.createdAt ? formatLocalDateTime(p.createdAt) : "—"}
              </td>
              <td className="py-1.5 px-2 font-mono">
                {p.paymentMethodCode}
                {p.reference ? ` (${p.reference})` : ""}
              </td>
              <td className="py-1.5 px-2 text-right font-mono font-semibold text-emerald-600 tabular-nums">
                {currencySymbol} {Number(p.amount).toFixed(2)}
              </td>
              <td className="py-1.5 px-2 text-right font-mono tabular-nums text-muted-foreground">
                {p.balanceAfter !== null && p.balanceAfter !== undefined
                  ? `${currencySymbol} ${Number(p.balanceAfter).toFixed(2)}`
                  : "—"}
              </td>
              <td className="py-1.5 px-2 text-muted-foreground">
                {p.collectedByName || "Admin"}
                {p.notes ? <span className="block text-[10px] italic">{p.notes}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
