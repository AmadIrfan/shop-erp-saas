"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDateTime } from "@/lib/date-utils";
import type { PosOrderRecord } from "@/features/pos/types";

export interface InvoiceReturnsCardProps {
  returns: NonNullable<PosOrderRecord["returns"]>;
  currencySymbol: string;
}

export function InvoiceReturnsCard({ returns, currencySymbol }: InvoiceReturnsCardProps) {
  if (!returns || returns.length === 0) return null;

  return (
    <Card className="p-3.5 bg-card border-border rounded-md space-y-2.5">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="assignment_return" className="text-sm text-amber-600" />
          Returns &amp; Credit Notes ({returns.length})
        </span>
      </div>
      <div className="space-y-2">
        {returns.map((ret) => (
          <div key={ret.id} className="rounded-md border border-border bg-muted/20 p-2.5 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-foreground">{ret.returnNumber}</span>
                <Badge variant="outline" className="text-[10px]">
                  {ret.refundMethod === "CUSTOMER_CREDIT" ? "Customer Credit" : "Cash Refund"}
                </Badge>
                <span className="text-[11px] font-mono text-muted-foreground">{formatLocalDateTime(ret.createdAt)}</span>
              </div>
              <span className="font-mono font-bold text-amber-600 tabular-nums">
                -{currencySymbol} {Number(ret.totalRefund).toFixed(2)}
              </span>
            </div>
            <div className="space-y-0.5 pl-1 border-l-2 border-amber-500/40">
              {ret.items.map((item) => (
                <div key={item.id} className="flex justify-between text-[11px]">
                  <span>{item.productName} × {Number(item.quantity)}</span>
                  <span className="font-mono text-muted-foreground">{currencySymbol} {Number(item.lineRefund).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground">
              By {ret.performedByName || "Admin"}{ret.reason ? ` • Reason: ${ret.reason}` : ""}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
