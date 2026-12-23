"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { CustomerDirectoryItem } from "../types";

export interface CustomerCreditRailProps {
  customer: CustomerDirectoryItem;
  currencySymbol: string;
}

export function CustomerCreditRail({ customer, currencySymbol }: CustomerCreditRailProps) {
  const currentBalance = Number(customer.currentBalance) || 0;
  const creditLimit = Number(customer.creditLimit) || 0;
  const pct = creditLimit > 0 ? Math.min(100, Math.round((currentBalance / creditLimit) * 100)) : 0;
  const isOver = creditLimit > 0 && currentBalance > creditLimit;
  const isNear = creditLimit > 0 && currentBalance >= creditLimit * 0.8 && !isOver;
  const barCls = isOver ? "bg-destructive" : isNear ? "bg-amber-500" : "bg-emerald-500";
  const phones = [customer.phone, ...(customer.secondaryPhones || [])].filter(Boolean).join(", ") || "—";
  const emails = [customer.email, ...(customer.secondaryEmails || [])].filter(Boolean).join(", ") || "—";

  return (
    <Card className="p-3.5 bg-card border-border rounded-md space-y-3">
      <div className="flex items-start gap-3 border-b border-border/60 pb-3">
        <Avatar className="h-11 w-11 rounded-full border border-border shrink-0">
          {customer.imageUrl ? <AvatarImage src={customer.imageUrl} alt={customer.name} /> : null}
          <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
            {customer.name.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5">
            <h2 className="text-sm font-bold truncate">{customer.name}</h2>
            {currentBalance > 0 && (
              <Badge variant="destructive" className="text-[10px] shrink-0 font-mono">
                Due {currencySymbol} {currentBalance.toFixed(0)}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1 mt-1">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {customer.customerType === "BUSINESS" ? "Business" : "Individual"}
            </Badge>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{customer.tier}</Badge>
            {customer.paymentTerms && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-mono">
                {customer.paymentTerms.replace(/_/g, " ")}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {creditLimit > 0 && (
        <div className="p-2.5 rounded-md border border-border bg-muted/20 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-foreground">Credit Health</span>
            <span className="font-mono text-muted-foreground">{pct}% used</span>
          </div>
          <div className="h-1.5 w-full bg-muted rounded-sm overflow-hidden">
            <div className={`h-full ${barCls}`} style={{ width: `${pct}%` }} />
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>Used: {currencySymbol} {currentBalance.toFixed(0)}</span>
            <span>Limit: {currencySymbol} {creditLimit.toFixed(0)}</span>
          </div>
        </div>
      )}

      <div className="divide-y divide-border/50 text-xs">
        <div className="py-1.5 flex items-start gap-2">
          <GoogleIcon name="phone" className="text-sm text-muted-foreground mt-0.5" />
          <div className="min-w-0">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Phones</span>
            <span className="font-mono break-all">{phones}</span>
          </div>
        </div>
        <div className="py-1.5 flex items-start gap-2">
          <GoogleIcon name="whatsapp" className="text-sm text-emerald-600 mt-0.5" />
          <div className="min-w-0">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">WhatsApp, CNIC &amp; Tax</span>
            <span className="font-mono break-all">
              {customer.whatsappNumber || "—"}
              {customer.cnic ? ` • ${customer.cnic}` : ""}
              {customer.taxNumber ? ` • Tax: ${customer.taxNumber}` : ""}
            </span>
          </div>
        </div>
        <div className="py-1.5 flex items-start gap-2">
          <GoogleIcon name="mail" className="text-sm text-muted-foreground mt-0.5" />
          <div className="min-w-0">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Emails</span>
            <span className="break-all">{emails}</span>
          </div>
        </div>
        <div className="pt-1.5 flex items-start gap-2">
          <GoogleIcon name="location_on" className="text-sm text-muted-foreground mt-0.5" />
          <div className="min-w-0 space-y-1">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Billing &amp; Shipping</span>
            <p>{customer.address || "—"}</p>
            {customer.shippingAddress && customer.shippingAddress !== customer.address && (
              <p className="text-[11px] text-muted-foreground">Ship: {customer.shippingAddress}</p>
            )}
            {customer.notes && <p className="text-muted-foreground italic">{customer.notes}</p>}
          </div>
        </div>
      </div>
    </Card>
  );
}
