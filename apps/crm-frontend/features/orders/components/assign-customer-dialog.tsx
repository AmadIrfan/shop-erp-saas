"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { assignOrderCustomerAction, searchPosCustomersAction } from "@/features/pos/actions/customer-actions";
import type { PosCustomerRecord } from "@/features/pos/types";

export interface AssignCustomerDialogProps {
  isOpen: boolean;
  orderId: string;
  orderNumber: string;
  currentCustomerId?: string | null;
  onClose: () => void;
  onAssigned: () => void;
}

export function AssignCustomerDialog({
  isOpen,
  orderId,
  orderNumber,
  currentCustomerId,
  onClose,
  onAssigned,
}: AssignCustomerDialogProps) {
  const [state, setState] = React.useState<{
    query: string;
    results: PosCustomerRecord[];
    isSearching: boolean;
    isSaving: boolean;
  }>({ query: "", results: [], isSearching: false, isSaving: false });

  React.useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const timer = setTimeout(() => {
      void searchPosCustomersAction(state.query.trim()).then((res) => {
        if (!active) return;
        setState((p) => ({ ...p, isSearching: false, results: res.success && res.data ? res.data : [] }));
      });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [isOpen, state.query]);

  const handleAssign = async (customer: PosCustomerRecord) => {
    setState((p) => ({ ...p, isSaving: true }));
    const res = await apiClient.execute(() => assignOrderCustomerAction(orderId, customer.id), {
      loadingMessage: `Assigning #${orderNumber} to ${customer.name}...`,
      successMessage: `Invoice assigned to ${customer.name}`,
    });
    setState((p) => ({ ...p, isSaving: false }));
    if (res.success) {
      onAssigned();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold">
            <GoogleIcon name="person_add" className="text-base text-primary" />
            <span>{currentCustomerId ? "Change Invoice Customer" : "Assign Customer to Invoice"}</span>
          </DialogTitle>
          <DialogDescription>Select a customer for Invoice #{orderNumber}. Any unpaid balance will be synced automatically.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5">
          <Input
            value={state.query}
            onChange={(e) => setState((p) => ({ ...p, query: e.target.value, isSearching: true }))}
            placeholder="Search customer by name, phone, or CNIC..."
            className="h-9 text-xs"
          />
          <div className="border border-border rounded-md divide-y divide-border/50 max-h-60 overflow-y-auto">
            {state.isSearching ? (
              <p className="p-3 text-xs text-muted-foreground text-center">Searching customers...</p>
            ) : state.results.length === 0 ? (
              <p className="p-3 text-xs text-muted-foreground text-center">No matching customers found.</p>
            ) : (
              state.results.map((c) => {
                const isCurrent = c.id === currentCustomerId;
                return (
                  <div key={c.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-muted/30">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{c.name}</p>
                      <p className="text-[11px] font-mono text-muted-foreground truncate">{c.phone || "No phone"}{c.cnic ? ` • ${c.cnic}` : ""}</p>
                    </div>
                    <Button type="button" size="sm" variant={isCurrent ? "secondary" : "outline"} disabled={isCurrent || state.isSaving} onClick={() => void handleAssign(c)}>
                      {isCurrent ? "Current" : "Assign"}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
