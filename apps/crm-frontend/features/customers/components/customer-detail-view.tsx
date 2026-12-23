"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { DataTable } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { PosReceiptDialog } from "@/features/pos/components/pos-receipt-dialog";
import { MessageComposerDialog, type MessageChannel } from "@/features/messaging/components/message-composer-dialog";
import { ROUTES } from "@/lib/routes";
import { fetchCustomerDetailsAction } from "../actions";
import { CUSTOMER_DETAIL_SECTION_OPTIONS } from "../constants";
import { CustomerFormDialog } from "./customer-form-dialog";
import { CustomerSalesChart } from "./customer-sales-chart";
import { CustomerPendingBillDialog } from "./customer-pending-bill-dialog";
import { CustomerPaymentDialog } from "./customer-payment-dialog";
import { buildCustomerDetailColumns, buildPendingReminderText } from "./customer-detail-columns";
import type { CustomerDetailsPayload } from "../types";
import type { PosOrderRecord, PosPaymentMethod, PosStoreInfo } from "@/features/pos/types";

export interface CustomerDetailViewProps {
  initialData: CustomerDetailsPayload;
  store: PosStoreInfo | null;
  paymentMethods?: PosPaymentMethod[];
}

export function CustomerDetailView({ initialData, store, paymentMethods = [] }: CustomerDetailViewProps) {
  const router = useRouter();
  const [state, setState] = React.useState<{
    data: CustomerDetailsPayload; tab: "INVOICES" | "LEDGER" | "MESSAGES" | "ACTIVITIES";
    isEditOpen: boolean; isPendingBillOpen: boolean; isPaymentOpen: boolean;
    receiptOrder: PosOrderRecord | null; composerChannel: MessageChannel | null; composerBody?: string; composerOrder?: PosOrderRecord | null;
  }>({ data: initialData, tab: "INVOICES", isEditOpen: false, isPendingBillOpen: false, isPaymentOpen: false, receiptOrder: null, composerChannel: null, composerOrder: null });

  const { customer, invoices, activities = [], messageLogs = [], ledgerEntries = [] } = state.data;
  const sym = store?.currencySymbol || "Rs";
  const currentBalance = Number(customer.currentBalance) || 0;
  const creditLimit = Number(customer.creditLimit) || 0;
  const availableCredit = creditLimit > 0 ? Math.max(0, creditLimit - currentBalance) : null;
  const validInvoices = invoices.filter((o) => o.status !== "HOLD" && o.status !== "VOID");
  const unpaidInvoices = validInvoices.filter((o) => o.paymentStatus !== "PAID");
  const totalSales = validInvoices.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const totalItems = validInvoices.reduce((s, o) => s + o.items.reduce((q, i) => q + (Number(i.quantity) || 0), 0), 0);

  const reloadDetails = async () => {
    const res = await fetchCustomerDetailsAction(customer.id);
    if (res.success && res.data) setState((p) => ({ ...p, data: res.data! }));
  };

  const { invoiceColumns, ledgerColumns, messageColumns, activityColumns } = buildCustomerDetailColumns({
    sym,
    onOpenOrder: (id) => router.push(ROUTES.ORDER_DETAILS(id)),
    onCollectPayment: () => setState((p) => ({ ...p, isPaymentOpen: true })),
    onSendWhatsappInvoice: (inv) => setState((p) => ({ ...p, composerChannel: "WHATSAPP", composerOrder: inv, composerBody: undefined })),
    onPrintReceipt: (inv) => setState((p) => ({ ...p, receiptOrder: inv })),
  });

  const phones = [customer.phone, ...(customer.secondaryPhones || [])].filter(Boolean).join(", ") || "—";
  const emails = [customer.email, ...(customer.secondaryEmails || [])].filter(Boolean).join(", ") || "—";

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2">
        <div className="flex items-center gap-2.5"><PageBackButton href={ROUTES.CUSTOMERS} label="Back" /><h1 className="text-sm font-bold text-foreground">Customer 360° Workspace</h1></div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isPendingBillOpen: true }))}><GoogleIcon name="add_circle" className="text-sm text-amber-600" /><span>Previous Bill</span></Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isPaymentOpen: true }))}><GoogleIcon name="payments" className="text-sm text-emerald-600" /><span>Collect Payment</span></Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, composerChannel: "WHATSAPP", composerBody: currentBalance > 0 ? buildPendingReminderText(customer.name, currentBalance, sym, store, unpaidInvoices, ledgerEntries) : undefined }))}><GoogleIcon name="whatsapp" className="text-sm text-emerald-600" /><span>{currentBalance > 0 ? "Remind Bill" : "WhatsApp"}</span></Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, composerChannel: "SMS", composerBody: undefined }))}><GoogleIcon name="sms" className="text-sm text-primary" /><span>SMS</span></Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isEditOpen: true }))}><GoogleIcon name="edit" className="text-sm" /><span>Edit</span></Button>
          <Button type="button" size="sm" onClick={() => router.push(`${ROUTES.POS}?customerId=${customer.id}`)}><GoogleIcon name="point_of_sale" className="text-sm" /><span>New Invoice</span></Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          <Card className="p-3.5 bg-card border-border rounded-md space-y-3">
            <div className="flex items-center gap-3 border-b border-border/60 pb-3">
              <Avatar className="h-11 w-11 rounded-full border border-border shrink-0">
                {customer.imageUrl ? <AvatarImage src={customer.imageUrl} alt={customer.name} /> : null}
                <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">{customer.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5"><h2 className="text-sm font-bold truncate">{customer.name}</h2>{currentBalance > 0 && <Badge variant="destructive" className="text-[10px] shrink-0 font-mono">Due {sym} {currentBalance.toFixed(0)}</Badge>}</div>
                <p className="text-[11px] font-mono text-muted-foreground mt-0.5">ID: {customer.id.slice(0, 8).toUpperCase()}</p>
              </div>
            </div>
            <div className="divide-y divide-border/50 text-xs">
              <div className="py-1.5 flex items-start gap-2"><GoogleIcon name="phone" className="text-sm text-muted-foreground mt-0.5" /><div className="min-w-0"><span className="text-[10px] text-muted-foreground uppercase font-semibold block">Phones</span><span className="font-mono break-all">{phones}</span></div></div>
              <div className="py-1.5 flex items-start gap-2"><GoogleIcon name="whatsapp" className="text-sm text-emerald-600 mt-0.5" /><div className="min-w-0"><span className="text-[10px] text-muted-foreground uppercase font-semibold block">WhatsApp &amp; CNIC</span><span className="font-mono break-all">{customer.whatsappNumber || "—"}{customer.cnic ? ` • ${customer.cnic}` : ""}</span></div></div>
              <div className="py-1.5 flex items-start gap-2"><GoogleIcon name="mail" className="text-sm text-muted-foreground mt-0.5" /><div className="min-w-0"><span className="text-[10px] text-muted-foreground uppercase font-semibold block">Emails</span><span className="break-all">{emails}</span></div></div>
              <div className="pt-1.5 flex items-start gap-2"><GoogleIcon name="location_on" className="text-sm text-muted-foreground mt-0.5" /><div className="min-w-0"><span className="text-[10px] text-muted-foreground uppercase font-semibold block">Address &amp; Notes</span><p>{customer.address || "—"}</p>{customer.notes && <p className="text-muted-foreground italic mt-0.5">{customer.notes}</p>}</div></div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-2">
            <Card className="p-2.5 bg-card border-border rounded-md flex items-center justify-between"><div><p className="text-[10px] text-muted-foreground uppercase font-semibold">Pending Balance</p><p className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${currentBalance > 0 ? "text-amber-600" : "text-emerald-600"}`}>{sym} {currentBalance.toFixed(2)}</p>{availableCredit !== null && <p className="text-[10px] font-mono text-muted-foreground">Avail: {sym} {availableCredit.toFixed(0)} / {creditLimit.toFixed(0)}</p>}</div><GoogleIcon name="account_balance_wallet" className="text-base text-amber-600" /></Card>
            <Card className="p-2.5 bg-card border-border rounded-md flex items-center justify-between"><div><p className="text-[10px] text-muted-foreground uppercase font-semibold">Total Sales</p><p className="text-sm font-bold font-mono text-primary tabular-nums mt-0.5">{sym} {totalSales.toFixed(2)}</p></div><GoogleIcon name="payments" className="text-base text-primary/70" /></Card>
            <Card className="p-2.5 bg-card border-border rounded-md flex items-center justify-between"><div><p className="text-[10px] text-muted-foreground uppercase font-semibold">Items Bought</p><p className="text-sm font-bold font-mono tabular-nums mt-0.5">{totalItems}</p></div><GoogleIcon name="inventory_2" className="text-base text-muted-foreground" /></Card>
            <Card className="p-2.5 bg-card border-border rounded-md flex items-center justify-between"><div><p className="text-[10px] text-muted-foreground uppercase font-semibold">Invoices</p><p className="text-sm font-bold font-mono tabular-nums mt-0.5">{invoices.length}</p></div><GoogleIcon name="receipt_long" className="text-base text-muted-foreground" /></Card>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-2.5">
          <CustomerSalesChart invoices={invoices} currencySymbol={sym} />
          <Card className="bg-card border-border rounded-md overflow-hidden">
            <div className="px-3 py-2 border-b border-border/60 flex flex-wrap items-center justify-between gap-2">
              <div className="w-full sm:w-auto"><OptionButtonGroup value={state.tab} options={CUSTOMER_DETAIL_SECTION_OPTIONS} columns={4} onChange={(v) => setState((p) => ({ ...p, tab: v }))} /></div>
              <span className="text-[11px] font-mono text-muted-foreground">{state.tab === "INVOICES" ? `${invoices.length} invoice(s)` : state.tab === "LEDGER" ? `${ledgerEntries.length} entry(s)` : state.tab === "MESSAGES" ? `${messageLogs.length} message(s)` : `${activities.length} event(s)`}</span>
            </div>
            {state.tab === "INVOICES" && <DataTable columns={invoiceColumns} data={invoices} keyExtractor={(inv) => inv.id} emptyState={{ icon: "receipt_long", title: "No invoices linked yet" }} />}
            {state.tab === "LEDGER" && <DataTable columns={ledgerColumns} data={ledgerEntries} keyExtractor={(l) => l.id} emptyState={{ icon: "account_balance_wallet", title: "No ledger transactions yet" }} />}
            {state.tab === "MESSAGES" && <DataTable columns={messageColumns} data={messageLogs} keyExtractor={(m) => m.id} emptyState={{ icon: "chat", title: "No messages sent yet" }} />}
            {state.tab === "ACTIVITIES" && <DataTable columns={activityColumns} data={activities} keyExtractor={(a) => a.id} emptyState={{ icon: "history", title: "No activities recorded yet" }} />}
          </Card>
        </div>
      </div>

      <CustomerFormDialog isOpen={state.isEditOpen} editingCustomer={customer} onClose={() => setState((p) => ({ ...p, isEditOpen: false }))} onSaved={reloadDetails} />
      <CustomerPendingBillDialog isOpen={state.isPendingBillOpen} customerId={customer.id} customerName={customer.name} currencySymbol={sym} onClose={() => setState((p) => ({ ...p, isPendingBillOpen: false }))} onSaved={reloadDetails} />
      <CustomerPaymentDialog isOpen={state.isPaymentOpen} customerId={customer.id} customerName={customer.name} currentBalance={currentBalance} currencySymbol={sym} unpaidInvoices={unpaidInvoices} paymentMethods={paymentMethods} onClose={() => setState((p) => ({ ...p, isPaymentOpen: false }))} onSaved={reloadDetails} />
      <PosReceiptDialog order={state.receiptOrder} store={store} onClose={() => setState((p) => ({ ...p, receiptOrder: null }))} />
      <MessageComposerDialog
        isOpen={Boolean(state.composerChannel)}
        initialChannel={state.composerChannel || "WHATSAPP"}
        customerId={customer.id}
        orderId={state.composerOrder?.id}
        invoiceNumber={state.composerOrder?.orderNumber}
        totalAmount={state.composerOrder ? `${sym} ${Number(state.composerOrder.total).toFixed(2)}` : undefined}
        paymentStatus={state.composerOrder?.paymentStatus}
        pendingBalance={currentBalance.toFixed(2)}
        customerName={customer.name}
        phone={customer.phone}
        whatsappNumber={customer.whatsappNumber}
        email={customer.email}
        storeName={store?.storeName}
        invoiceSummary={state.composerBody}
        onClose={() => { setState((p) => ({ ...p, composerChannel: null, composerBody: undefined, composerOrder: null })); void reloadDetails(); }}
      />
    </div>
  );
}
