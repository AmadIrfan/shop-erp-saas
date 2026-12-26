"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { CustomerDirectoryItem, CustomerSegment } from "../types";

interface CustomerKpiStripProps {
  customers: CustomerDirectoryItem[];
  currencySymbol: string;
  activeSegment: CustomerSegment;
  onSelectSegment: (segment: CustomerSegment) => void;
}

export function CustomerKpiStrip({
  customers,
  currencySymbol,
  activeSegment,
  onSelectSegment,
}: CustomerKpiStripProps) {
  const totalCount = customers.length;
  const creditAccounts = customers.filter((c) => Boolean(c.allowCredit)).length;
  const totalReceivables = customers.reduce((sum, c) => sum + (Number(c.currentBalance) || 0), 0);
  const overLimitCount = customers.filter(
    (c) => Number(c.creditLimit) > 0 && Number(c.currentBalance) > Number(c.creditLimit)
  ).length;

  const kpis: Array<{
    segment: CustomerSegment;
    label: string;
    value: string;
    subtext: string;
    icon: string;
    tone: string;
  }> = [
    {
      segment: "ALL",
      label: "Total Customers",
      value: String(totalCount),
      subtext: `${customers.filter((c) => c.customerType === "BUSINESS").length} business accounts`,
      icon: "groups",
      tone: "text-primary",
    },
    {
      segment: "VIP_WHOLESALE",
      label: "Credit & VIP Accounts",
      value: String(creditAccounts),
      subtext: "Authorized pay-later profiles",
      icon: "verified_user",
      tone: "text-indigo-600 dark:text-indigo-400",
    },
    {
      segment: "PENDING",
      label: "Total Receivables",
      value: `${currencySymbol} ${totalReceivables.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: `${customers.filter((c) => (Number(c.currentBalance) || 0) > 0).length} pending balances`,
      icon: "account_balance_wallet",
      tone: "text-amber-600 dark:text-amber-400",
    },
    {
      segment: "OVER_LIMIT",
      label: "Over Credit Limit",
      value: String(overLimitCount),
      subtext: overLimitCount > 0 ? "Requires collection follow-up" : "All accounts within limit",
      icon: "warning",
      tone: overLimitCount > 0 ? "text-destructive" : "text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {kpis.map((kpi) => {
        const isActive = activeSegment === kpi.segment;
        return (
          <Card
            key={kpi.segment}
            onClick={() => onSelectSegment(kpi.segment)}
            className={`p-3 cursor-pointer transition-colors hover:bg-muted/40 ${
              isActive ? "border-primary bg-primary/5" : "border-border"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider truncate">
                  {kpi.label}
                </p>
                <p className={`text-lg font-bold font-mono tabular-nums mt-0.5 truncate ${kpi.tone}`}>
                  {kpi.value}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{kpi.subtext}</p>
              </div>
              <div className="h-8 w-8 rounded-md bg-muted/60 flex items-center justify-center shrink-0">
                <DynamicIcon name={kpi.icon} size={18} className={kpi.tone} />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
