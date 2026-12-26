"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { PosCustomerRecord } from "@/features/pos/types";

export interface InvoiceCustomerCardProps {
  customer: PosCustomerRecord | null | undefined;
  tradesperson?: { id: string; name: string; tradeSpecialty?: string | null } | null;
  canEditCustomer: boolean;
  onAssignCustomer: () => void;
  onOpenProfile: (id: string) => void;
  onCollapse: () => void;
}

export function InvoiceCustomerCard({
  customer,
  tradesperson,
  canEditCustomer,
  onAssignCustomer,
  onOpenProfile,
  onCollapse,
}: InvoiceCustomerCardProps) {
  const initials = (customer?.name || "WI").slice(0, 2).toUpperCase();

  return (
    <Card className="bg-card border-border rounded-md overflow-hidden">
      <div className="h-14 bg-gradient-to-r from-primary/25 via-primary/10 to-muted/40 border-b border-border/50 relative flex items-start justify-end p-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onCollapse}
          className="h-6 w-6 bg-card/80 hover:bg-card"
          title="Close customer panel"
        >
          <GoogleIcon name="close" className="text-xs" />
        </Button>
      </div>

      <div className="px-3.5 pb-3.5">
        <div className="flex items-end justify-between gap-2 -mt-7 mb-2.5">
          <Avatar className="h-14 w-14 rounded-full border-2 border-card bg-card shadow-sm shrink-0">
            {customer?.imageUrl ? <AvatarImage src={customer.imageUrl} alt={customer.name} /> : null}
            <AvatarFallback className="text-sm font-bold bg-primary/10 text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex items-center gap-1 pt-7">
            {canEditCustomer && (
              <Button type="button" variant="outline" size="sm" onClick={onAssignCustomer}>
                {customer ? "Change" : "Assign"}
              </Button>
            )}
            {customer && (
              <Button type="button" variant="outline" size="sm" onClick={() => onOpenProfile(customer.id)}>
                Profile
              </Button>
            )}
          </div>
        </div>

        {customer ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-bold text-sm text-foreground">{customer.name}</p>
              {customer.tier && <Badge variant="secondary" className="text-[10px]">{customer.tier}</Badge>}
            </div>
            <div className="space-y-1 text-xs text-muted-foreground pt-1 border-t border-border/50">
              {customer.phone && (
                <p className="flex items-center gap-1.5 font-mono">
                  <GoogleIcon name="call" className="text-xs text-primary" />
                  <span>{customer.phone}</span>
                </p>
              )}
              {customer.whatsappNumber && (
                <p className="flex items-center gap-1.5 font-mono text-emerald-600 dark:text-emerald-400">
                  <GoogleIcon name="chat" className="text-xs" />
                  <span>{customer.whatsappNumber}</span>
                </p>
              )}
              {customer.cnic && (
                <p className="flex items-center gap-1.5 font-mono">
                  <GoogleIcon name="badge" className="text-xs" />
                  <span>{customer.cnic}</span>
                </p>
              )}
              {customer.email && (
                <p className="flex items-center gap-1.5">
                  <GoogleIcon name="mail" className="text-xs" />
                  <span className="truncate">{customer.email}</span>
                </p>
              )}
              {customer.address && (
                <p className="flex items-start gap-1.5 pt-0.5">
                  <GoogleIcon name="location_on" className="text-xs shrink-0 mt-0.5" />
                  <span>{customer.address}</span>
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="font-bold text-sm text-foreground">Walk-in Customer</p>
            <p className="text-xs text-muted-foreground">No customer profile linked to this invoice.</p>
          </div>
        )}

        {tradesperson && (
          <div className="pt-2 mt-2.5 border-t border-border/60 text-xs flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Ordered By:</span>
            <Button type="button" variant="ghost" size="sm" onClick={() => onOpenProfile(tradesperson.id)} className="h-auto p-0 font-semibold text-primary">
              {tradesperson.name} ({tradesperson.tradeSpecialty || "CONTRACTOR"})
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
