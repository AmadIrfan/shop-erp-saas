"use client";

import React, { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { CustomSelect } from "@/components/ui/custom-select";
import { FilterPopover } from "@/components/ui/filter-popover";
import { DataTable } from "@/components/ui/data-table";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { PageBackButton } from "@/components/page-back-button";
import { AppTourOverlay, TourTriggerButton, useAppTour } from "@/features/tour";
import { ROUTES } from "@/lib/routes";
import { CUSTOMER_SEGMENT_TABS, CUSTOMER_SORT_OPTIONS } from "../constants";
import { exportCustomersCsv, useCustomersHandlers } from "../handlers/use-customers-handlers";
import { CustomerFormDialog } from "./customer-form-dialog";
import { CustomerFilterPanel } from "./customer-filter-panel";
import { CustomerKpiStrip } from "./customer-kpi-strip";
import { buildCustomerDirectoryColumns } from "./customer-directory-columns";
import type { CustomerDirectoryItem, CustomerSegment, CustomersPageState } from "../types";

export interface CustomersPageViewProps {
  initialCustomers: CustomerDirectoryItem[];
  currencySymbol: string;
}

export function CustomersPageView({ initialCustomers, currencySymbol }: CustomersPageViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tour = useAppTour("customers");

  const [state, setState] = React.useState<CustomersPageState>(() => ({
    customers: initialCustomers, search: "", sortBy: "RECENT", segment: "ALL", filters: { tier: "", contact: "", activity: "", credit: "", spent: "" }, isLoading: false, deleteTarget: null, referenceNow: Date.now(),
  }));

  const { reloadCustomers, handleConfirmDelete } = useCustomersHandlers(
    state, setState, () => router.push(`${pathname}?action=new`)
  );

  const actionParam = searchParams.get("action");
  const editIdParam = searchParams.get("edit");
  const editingCustomer = useMemo(
    () => (editIdParam ? state.customers.find((c) => c.id === editIdParam) || null : null),
    [editIdParam, state.customers]
  );
  const isModalOpen = actionParam === "new" || Boolean(editingCustomer);

  const filteredCustomers = useMemo(() => {
    const thirtyDaysAgo = (state.referenceNow || 0) - 30 * 86_400_000;
    const list = state.customers.filter((c) => {
      const bal = Number(c.currentBalance) || 0;
      const lim = Number(c.creditLimit) || 0;
      const lastTs = c.lastPurchaseAt ? new Date(c.lastPurchaseAt).getTime() : 0;
      if (state.segment === "PENDING" && bal <= 0) return false;
      if (state.segment === "OVER_LIMIT" && !(lim > 0 && bal > lim)) return false;
      if (state.segment === "VIP_WHOLESALE" && c.tier !== "VIP" && c.tier !== "Wholesale") return false;
      if (state.segment === "INACTIVE_30D" && lastTs >= thirtyDaysAgo) return false;
      if (state.filters.tier && c.tier !== state.filters.tier) return false;
      if (state.filters.contact === "HAS_WHATSAPP" && !c.whatsappNumber) return false;
      if (state.filters.contact === "HAS_PHONE" && !c.phone) return false;
      if (state.filters.contact === "HAS_CNIC" && !c.cnic) return false;
      if (state.filters.contact === "HAS_EMAIL" && !c.email) return false;
      if (state.filters.activity === "HAS_INVOICES" && c.invoiceCount <= 0) return false;
      if (state.filters.activity === "NO_INVOICES" && c.invoiceCount > 0) return false;
      if (state.filters.activity === "ACTIVE_30D" && !(lastTs >= thirtyDaysAgo)) return false;
      if (state.filters.activity === "INACTIVE_30D" && lastTs >= thirtyDaysAgo) return false;
      if (state.filters.credit === "HAS_BALANCE" && bal <= 0) return false;
      if (state.filters.credit === "OVER_LIMIT" && !(lim > 0 && bal > lim)) return false;
      if (state.filters.credit === "SETTLED" && bal !== 0) return false;
      if (state.filters.credit === "CREDIT_ENABLED" && !c.allowCredit) return false;
      const spent = Number(c.totalSpent) || 0;
      if (state.filters.spent === "GT_1000" && spent < 1000) return false;
      if (state.filters.spent === "GT_10000" && spent < 10000) return false;
      if (state.filters.spent === "GT_50000" && spent < 50000) return false;
      return true;
    });
    if (state.sortBy === "BALANCE_DESC") return [...list].sort((a, b) => (Number(b.currentBalance) || 0) - (Number(a.currentBalance) || 0));
    if (state.sortBy === "SPENT_DESC") return [...list].sort((a, b) => (Number(b.totalSpent) || 0) - (Number(a.totalSpent) || 0));
    return list;
  }, [state.customers, state.segment, state.filters, state.sortBy, state.referenceNow]);

  const activeFilters = Object.entries(state.filters).filter(([, v]) => Boolean(v));
  const setFilter = (key: keyof CustomersPageState["filters"], val: string) =>
    setState((p) => ({ ...p, filters: { ...p.filters, [key]: val } }));

  const columns = buildCustomerDirectoryColumns({
    currencySymbol,
    filters: state.filters,
    setFilter,
    onNavigate: (url) => router.push(url),
    onEdit: (id) => router.push(`${pathname}?edit=${id}`),
    onDelete: (c) => setState((p) => ({ ...p, deleteTarget: c })),
  });

  return (
    <div className="w-full space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3 py-2">
        <div className="flex items-center gap-2.5">
          <PageBackButton href={ROUTES.DASHBOARD} label="Back" />
          <div>
            <h1 className="text-sm font-bold text-foreground flex items-center gap-1.5"><GoogleIcon name="group" className="text-primary text-base" />Customers Directory ({filteredCustomers.length})</h1>
            <p className="text-[11px] text-muted-foreground">Customer profiles, multi-contact details, and linked invoices.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <TourTriggerButton onClick={tour.startTour} />
          <Button type="button" variant="outline" size="sm" onClick={() => exportCustomersCsv(filteredCustomers)}>
            <GoogleIcon name="download" className="text-sm" /><span>Export CSV</span>
          </Button>
          <Button type="button" size="sm" data-tour="customers-add" onClick={() => router.push(`${pathname}?action=new`)}>
            <GoogleIcon name="person_add" className="text-sm" /><span>Add Customer (Alt+N)</span>
          </Button>
        </div>
      </div>

      <CustomerKpiStrip
        customers={state.customers}
        currencySymbol={currencySymbol}
        activeSegment={state.segment}
        onSelectSegment={(segment: CustomerSegment) => setState((p) => ({ ...p, segment }))}
      />

      <Card className="p-2 bg-card border-border rounded-md space-y-2">
        <div data-tour="customers-segments" className="flex flex-wrap items-center gap-1.5 border-b border-border pb-2">
          {CUSTOMER_SEGMENT_TABS.map((tab) => (
            <Button
              key={tab.value}
              type="button"
              size="sm"
              variant={state.segment === tab.value ? "default" : "outline"}
              onClick={() => setState((p) => ({ ...p, segment: tab.value }))}
            >
              <DynamicIcon name={tab.icon} className="text-xs" />
              <span>{tab.label}</span>
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="w-full sm:w-80">
            <AppSearchBar value={state.search} onChange={(v) => setState((p) => ({ ...p, search: v }))} isLoading={state.isLoading} placeholder="Search name, phone, WhatsApp, CNIC, email..." />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-36">
              <CustomSelect
                value={state.sortBy}
                options={CUSTOMER_SORT_OPTIONS}
                searchable={false}
                triggerClassName="h-8 text-xs"
                onChange={(v) => setState((p) => ({ ...p, sortBy: v as CustomersPageState["sortBy"] }))}
              />
            </div>
            <FilterPopover
              align="end"
              className="w-36 h-8 justify-between"
              activeCount={activeFilters.length}
              onReset={() => setState((p) => ({ ...p, filters: { tier: "", contact: "", activity: "", credit: "", spent: "" } }))}
            >
              <CustomerFilterPanel filters={state.filters} onToggleFilter={setFilter} />
            </FilterPopover>
          </div>
        </div>
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeFilters.map(([k, v]) => (
              <Badge key={k} variant="secondary" className="text-[10px] gap-1 pr-1">
                <span>{k}: {v}</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => setFilter(k as keyof CustomersPageState["filters"], "")} className="h-4 w-4 p-0"><GoogleIcon name="close" className="text-[11px]" /></Button>
              </Badge>
            ))}
          </div>
        )}
      </Card>

      <Card className="bg-card border-border rounded-md overflow-hidden">
        <DataTable columns={columns} data={filteredCustomers} keyExtractor={(c) => c.id} isLoading={state.isLoading} skeletonRows={6}
          emptyState={{ icon: "group", title: "No customers match", description: "Adjust filters or create a new customer profile." }} />
      </Card>

      <CustomerFormDialog isOpen={isModalOpen} editingCustomer={editingCustomer} existingCustomers={state.customers} onClose={() => router.push(pathname)} onSaved={() => reloadCustomers()} />

      <Dialog open={Boolean(state.deleteTarget)} onOpenChange={(open) => !open && setState((p) => ({ ...p, deleteTarget: null }))}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Disable Customer?</DialogTitle><DialogDescription>Disables <strong>{state.deleteTarget?.name}</strong> while preserving historical invoices.</DialogDescription></DialogHeader>
          <DialogFooter><Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, deleteTarget: null }))}>Cancel</Button><Button type="button" variant="destructive" size="sm" onClick={() => void handleConfirmDelete()}>Disable</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <AppTourOverlay isOpen={tour.isOpen} steps={tour.steps} stepIndex={tour.stepIndex} onNext={tour.nextStep} onPrev={tour.prevStep} onSkip={tour.skipTour} />
    </div>
  );
}
