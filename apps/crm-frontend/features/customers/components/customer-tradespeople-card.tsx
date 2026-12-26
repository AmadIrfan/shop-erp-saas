"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { linkCustomerTradespersonAction, unlinkCustomerTradespersonAction } from "../actions/tradespeople-actions";
import type { LinkedClientItem, LinkedTradespersonItem, TradespersonOption } from "../types";

export interface CustomerTradespeopleCardProps {
  customerId: string;
  tradeSpecialty?: string | null;
  linkedTradespeople: LinkedTradespersonItem[];
  linkedClients: LinkedClientItem[];
  availableTradespeople: TradespersonOption[];
  referredOrdersCount?: number;
  referredTotalVolume?: string;
  currencySymbol: string;
  onUpdated: () => Promise<void>;
}

export function CustomerTradespeopleCard({
  customerId,
  tradeSpecialty,
  linkedTradespeople,
  linkedClients,
  availableTradespeople,
  referredOrdersCount = 0,
  referredTotalVolume = "0.00",
  currencySymbol,
  onUpdated,
}: CustomerTradespeopleCardProps) {
  const router = useRouter();
  const [state, setState] = React.useState<{ selectedId: string }>({ selectedId: "" });

  const linkableOptions = React.useMemo(
    () =>
      availableTradespeople
        .filter((tp) => tp.id !== customerId && !linkedTradespeople.some((lt) => lt.id === tp.id))
        .map((tp) => ({
          value: tp.id,
          label: `${tp.name} (${tp.tradeSpecialty || "CONTRACTOR"})`,
        })),
    [availableTradespeople, customerId, linkedTradespeople]
  );

  const handleLink = async () => {
    if (!state.selectedId) return;
    const res = await apiClient.execute(
      () => linkCustomerTradespersonAction({ customerId, tradespersonId: state.selectedId }),
      { loadingMessage: "Linking tradesperson...", successMessage: "Tradesperson linked." }
    );
    if (res.success) {
      setState({ selectedId: "" });
      await onUpdated();
    }
  };

  const handleUnlink = async (tradespersonId: string) => {
    const res = await apiClient.execute(
      () => unlinkCustomerTradespersonAction(customerId, tradespersonId),
      { loadingMessage: "Unlinking...", successMessage: "Unlinked." }
    );
    if (res.success) await onUpdated();
  };

  return (
    <Card className="p-3 bg-card border-border rounded-md space-y-2.5">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="engineering" className="text-sm text-primary" />
          Linked Tradespeople
        </span>
        {tradeSpecialty && <Badge variant="secondary" className="text-[10px]">{tradeSpecialty}</Badge>}
      </div>

      {linkableOptions.length > 0 && (
        <div className="flex items-center gap-1.5">
          <div className="flex-1 min-w-0">
            <CustomSelect
              value={state.selectedId}
              options={[{ value: "", label: "Select Carpenter / Contractor..." }, ...linkableOptions]}
              onChange={(v) => setState({ selectedId: v })}
            />
          </div>
          <Button type="button" size="sm" disabled={!state.selectedId} onClick={() => void handleLink()}>
            Link
          </Button>
        </div>
      )}

      {linkedTradespeople.length === 0 ? (
        <p className="text-[11px] text-muted-foreground">No tradespeople linked to this customer.</p>
      ) : (
        <div className="space-y-1.5">
          {linkedTradespeople.map((tp) => (
            <div key={tp.id} className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-sm border border-border bg-muted/20 text-xs">
              <Button type="button" variant="ghost" size="sm" onClick={() => router.push(ROUTES.CUSTOMER_DETAILS(tp.id))} className="h-auto p-0 justify-start text-left min-w-0">
                <div>
                  <p className="font-semibold truncate">{tp.name}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">{tp.tradeSpecialty}{tp.phone ? ` • ${tp.phone}` : ""}</p>
                </div>
              </Button>
              <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => void handleUnlink(tp.id)}>
                <GoogleIcon name="close" className="text-xs" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {(tradeSpecialty || linkedClients.length > 0) && (
        <div className="pt-2 border-t border-border/60 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-muted-foreground">
            <span>Clients &amp; Referred Orders ({referredOrdersCount})</span>
            <span className="font-mono text-primary">{currencySymbol} {referredTotalVolume}</span>
          </div>
          {linkedClients.length === 0 ? (
            <p className="text-[11px] text-muted-foreground">No clients linked yet.</p>
          ) : (
            linkedClients.map((cl) => (
              <div key={cl.id} className="flex items-center justify-between px-2 py-1 rounded-sm border border-border/70 text-[11px]">
                <Button type="button" variant="ghost" size="sm" onClick={() => router.push(ROUTES.CUSTOMER_DETAILS(cl.id))} className="h-auto p-0 font-medium truncate">
                  {cl.name}
                </Button>
                <span className="font-mono text-muted-foreground shrink-0">{cl.ordersCount} ord • {currencySymbol} {cl.totalVolume}</span>
              </div>
            ))
          )}
        </div>
      )}
    </Card>
  );
}
