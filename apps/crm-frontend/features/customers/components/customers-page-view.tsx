"use client";

import React, { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { FilterPopover } from "@/components/ui/filter-popover";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import { CUSTOMER_FILTER_GROUPS } from "../constants";
import { useCustomersHandlers } from "../handlers/use-customers-handlers";
import { CustomerFormDialog } from "./customer-form-dialog";
import type { CustomerDirectoryItem, CustomersPageState } from "../types";

export interface CustomersPageViewProps {
  initialCustomers: CustomerDirectoryItem[];
  currencySymbol: string;
}

export function CustomersPageView({ initialCustomers, currencySymbol }: CustomersPageViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [state, setState] = React.useState<CustomersPageState>({
    customers: initialCustomers, search: "", filters: { tier: "", contact: "", activity: "" }, isLoading: false, deleteTarget: null,
  });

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
    return state.customers.filter((c) => {
      if (state.filters.contact === "HAS_WHATSAPP" && !c.whatsappNumber) return false;
      if (state.filters.contact === "HAS_PHONE" && !c.phone) return false;
      if (state.filters.contact === "HAS_CNIC" && !c.cnic) return false;
      if (state.filters.contact === "HAS_EMAIL" && !c.email) return false;
      if (state.filters.activity === "HAS_INVOICES" && c.invoiceCount <= 0) return false;
      if (state.filters.activity === "NO_INVOICES" && c.invoiceCount > 0) return false;
      return true;
    });
  }, [state.customers, state.filters.contact, state.filters.activity]);

  const activeFilters = Object.entries(state.filters).filter(([, v]) => Boolean(v));
  const setFilter = (key: keyof CustomersPageState["filters"], val: string) =>
    setState((p) => ({ ...p, filters: { ...p.filters, [key]: val } }));

  const columns: Array<DataTableColumn<CustomerDirectoryItem>> = [
    {
      key: "name",
      header: "Customer",
      render: (c) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6 rounded-full border border-border shrink-0">
            {c.imageUrl ? <AvatarImage src={c.imageUrl} alt={c.name} /> : null}
            <AvatarFallback className="text-[10px] font-bold">{c.name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <Button type="button" variant="ghost" size="sm" onClick={() => router.push(ROUTES.CUSTOMER_DETAILS(c.id))} className="h-auto p-0 font-semibold text-primary text-xs">
            {c.name}
          </Button>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      headerFilter: { value: state.filters.contact, options: CUSTOMER_FILTER_GROUPS[1].options, onChange: (v) => setFilter("contact", v) },
      render: (c) => <span className="font-mono text-[11px]">{c.phone || "—"}</span>,
    },
    {
      key: "whatsapp",
      header: "WhatsApp",
      render: (c) => <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">{c.whatsappNumber || "—"}</span>,
    },
    {
      key: "cnic",
      header: "CNIC",
      render: (c) => <span className="font-mono text-[11px] text-muted-foreground">{c.cnic || "—"}</span>,
    },
    {
      key: "email",
      header: "Email",
      render: (c) => <span className="text-[11px] max-w-[160px] truncate block">{c.email || "—"}</span>,
    },
    {
      key: "address",
      header: "Address",
      render: (c) => <span className="text-[11px] text-muted-foreground max-w-[140px] truncate block">{c.address || "—"}</span>,
    },
    {
      key: "invoices",
      header: "Invoices",
      align: "right",
      headerFilter: { value: state.filters.activity, options: CUSTOMER_FILTER_GROUPS[2].options, onChange: (v) => setFilter("activity", v) },
      render: (c) => <span className="font-mono font-semibold tabular-nums">{c.invoiceCount}</span>,
    },
    {
      key: "spent",
      header: "Total Spent",
      align: "right",
      render: (c) => <span className="font-mono font-semibold tabular-nums">{currencySymbol} {Number(c.totalSpent).toFixed(2)}</span>,
    },
    {
      key: "pending",
      header: "Pending Bill",
      align: "right",
      render: (c) => {
        const bal = Number(c.currentBalance) || 0;
        return <span className={`font-mono font-semibold tabular-nums ${bal > 0 ? "text-amber-600" : "text-muted-foreground"}`}>{currencySymbol} {bal.toFixed(2)}</span>;
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (c) => (
        <div className="inline-flex items-center gap-1">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.CUSTOMER_DETAILS(c.id))}>Profile</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => router.push(`${pathname}?edit=${c.id}`)}><GoogleIcon name="edit" className="text-sm" /></Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setState((p) => ({ ...p, deleteTarget: c }))} className="text-destructive"><GoogleIcon name="delete" className="text-sm" /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2.5">
        <div className="flex items-center gap-3">
          <PageBackButton href={ROUTES.DASHBOARD} label="Dashboard" />
          <div>
            <h1 className="text-base font-bold text-foreground flex items-center gap-2"><GoogleIcon name="group" className="text-primary text-lg" />Customers Directory ({filteredCustomers.length})</h1>
            <p className="text-xs text-muted-foreground">Customer profiles, multi-contact details, and linked 10-digit invoices.</p>
          </div>
        </div>
        <Button type="button" size="sm" onClick={() => router.push(`${pathname}?action=new`)}>
          <GoogleIcon name="person_add" className="text-sm" /><span>Add Customer (Alt+N)</span>
        </Button>
      </div>

      <Card className="p-2.5 bg-card border-border rounded-md space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="w-full sm:w-80">
            <AppSearchBar value={state.search} onChange={(v) => setState((p) => ({ ...p, search: v }))} isLoading={state.isLoading} placeholder="Search name, phone, WhatsApp, CNIC, email..." />
          </div>
          <FilterPopover align="end" activeCount={activeFilters.length} onReset={() => setState((p) => ({ ...p, filters: { tier: "", contact: "", activity: "" } }))}>
            <div className="p-2.5 space-y-2.5 w-72">
              {CUSTOMER_FILTER_GROUPS.filter((g) => g.key !== "tier").map((grp) => (
                <OptionButtonGroup key={grp.key} label={grp.label} value={state.filters[grp.key as keyof typeof state.filters]} options={grp.options}
                  onChange={(v) => setFilter(grp.key as keyof CustomersPageState["filters"], state.filters[grp.key as keyof typeof state.filters] === v ? "" : v)} />
              ))}
            </div>
          </FilterPopover>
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

      <CustomerFormDialog isOpen={isModalOpen} editingCustomer={editingCustomer} onClose={() => router.push(pathname)} onSaved={() => reloadCustomers()} />

      <Dialog open={Boolean(state.deleteTarget)} onOpenChange={(open) => !open && setState((p) => ({ ...p, deleteTarget: null }))}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Disable Customer?</DialogTitle><DialogDescription>Disables <strong>{state.deleteTarget?.name}</strong> while preserving historical invoices.</DialogDescription></DialogHeader>
          <DialogFooter><Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, deleteTarget: null }))}>Cancel</Button><Button type="button" variant="destructive" size="sm" onClick={() => void handleConfirmDelete()}>Disable</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
