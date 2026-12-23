import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { DataTableColumn } from "@/components/ui/data-table";
import { formatLocalDate } from "@/lib/date-utils";
import { ROUTES } from "@/lib/routes";
import { CUSTOMER_FILTER_GROUPS } from "../constants";
import type { CustomerDirectoryItem, CustomersPageState } from "../types";

export function buildCustomerDirectoryColumns(params: {
  currencySymbol: string;
  filters: CustomersPageState["filters"];
  setFilter: (key: keyof CustomersPageState["filters"], val: string) => void;
  onNavigate: (url: string) => void;
  onEdit: (id: string) => void;
  onDelete: (customer: CustomerDirectoryItem) => void;
}): Array<DataTableColumn<CustomerDirectoryItem>> {
  const { currencySymbol, filters, setFilter, onNavigate, onEdit, onDelete } = params;

  return [
    {
      key: "name",
      header: "Customer",
      render: (c) => (
        <div className="flex items-center gap-2.5">
          <Avatar className="h-7 w-7 rounded-full border border-border shrink-0">
            {c.imageUrl ? <AvatarImage src={c.imageUrl} alt={c.name} /> : null}
            <AvatarFallback className="text-[10px] font-bold">{c.name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <Button type="button" variant="ghost" size="sm" onClick={() => onNavigate(ROUTES.CUSTOMER_DETAILS(c.id))} className="h-auto p-0 font-semibold text-primary text-xs">
              {c.name}
            </Button>
            <div className="flex items-center gap-1 mt-0.5">
              <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 font-normal">
                {c.customerType === "BUSINESS" ? "Business" : "Individual"}
              </Badge>
              {c.tier && c.tier !== "Regular" && (
                <Badge variant="secondary" className="text-[9px] px-1 py-0 h-4">{c.tier}</Badge>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Phone & WhatsApp",
      headerFilter: { value: filters.contact, options: CUSTOMER_FILTER_GROUPS[1].options, onChange: (v) => setFilter("contact", v) },
      render: (c) => (
        <div className="text-[11px] font-mono leading-tight">
          <div>{c.phone || "—"}</div>
          {c.whatsappNumber && <div className="text-[10px] text-emerald-600 dark:text-emerald-400">WA: {c.whatsappNumber}</div>}
        </div>
      ),
    },
    {
      key: "cnic",
      header: "Tax / ID & Address",
      render: (c) => (
        <div className="text-[11px] leading-tight">
          <div className="font-mono text-muted-foreground">
            {c.taxNumber ? `Tax: ${c.taxNumber}` : c.cnic || "—"}
          </div>
          {c.address && <div className="text-[10px] text-muted-foreground truncate max-w-[150px]">{c.address}</div>}
        </div>
      ),
    },
    {
      key: "invoices",
      header: "Invoices",
      align: "right",
      headerFilter: { value: filters.activity, options: CUSTOMER_FILTER_GROUPS[2].options, onChange: (v) => setFilter("activity", v) },
      render: (c) => <span className="font-mono font-semibold tabular-nums">{c.invoiceCount}</span>,
    },
    {
      key: "lastVisit",
      header: "Last Visit",
      render: (c) => <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDate(c.lastPurchaseAt)}</span>,
    },
    {
      key: "spent",
      header: "Total Spent",
      align: "right",
      render: (c) => <span className="font-mono font-semibold tabular-nums">{currencySymbol} {Number(c.totalSpent).toFixed(2)}</span>,
    },
    {
      key: "pending",
      header: "Pending / Limit",
      align: "right",
      headerFilter: { value: filters.credit, options: CUSTOMER_FILTER_GROUPS[3].options, onChange: (v) => setFilter("credit", v) },
      render: (c) => {
        const bal = Number(c.currentBalance) || 0;
        const limit = Number(c.creditLimit) || 0;
        const isOver = limit > 0 && bal > limit;
        const isNear = limit > 0 && bal >= limit * 0.8 && !isOver;
        const cls = isOver ? "text-destructive font-bold" : isNear ? "text-amber-600 font-semibold" : bal > 0 ? "text-amber-600 font-semibold" : "text-emerald-600 dark:text-emerald-400";
        const pct = limit > 0 ? Math.min(100, Math.round((bal / limit) * 100)) : 0;
        const barCls = isOver ? "bg-destructive" : isNear ? "bg-amber-500" : "bg-emerald-500";
        return (
          <div className="font-mono tabular-nums leading-tight flex flex-col items-end gap-0.5">
            <div className={cls}>{currencySymbol} {bal.toFixed(2)}</div>
            {limit > 0 && (
              <>
                <div className="text-[10px] text-muted-foreground">Limit: {currencySymbol} {limit.toFixed(0)}</div>
                <div className="h-1 w-20 bg-muted rounded-sm overflow-hidden">
                  <div className={`h-full ${barCls}`} style={{ width: `${pct}%` }} />
                </div>
              </>
            )}
          </div>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (c) => (
        <div className="inline-flex items-center gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={() => onNavigate(`${ROUTES.POS}?customerId=${c.id}`)} title="New POS Sale"><GoogleIcon name="point_of_sale" className="text-sm" /></Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => onEdit(c.id)} title="Edit"><GoogleIcon name="edit" className="text-sm" /></Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => onDelete(c)} className="text-destructive" title="Disable"><GoogleIcon name="delete" className="text-sm" /></Button>
        </div>
      ),
    },
  ];
}
