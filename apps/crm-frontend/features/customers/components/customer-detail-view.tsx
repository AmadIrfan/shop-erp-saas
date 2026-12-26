"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { PosReceiptDialog } from "@/features/pos/components/pos-receipt-dialog";
import { MessageComposerDialog, type MessageChannel } from "@/features/messaging/components/message-composer-dialog";
import { canSendWhatsapp, useWhatsappConnection } from "@/features/messaging/hooks/use-whatsapp-connection";
import { formatWhatsappInvoiceTable } from "@/features/messaging/constants/whatsapp-format";
import { ROUTES } from "@/lib/routes";
import { fetchCustomerDetailsAction } from "../actions";
import { CUSTOMER_DETAIL_SECTION_OPTIONS } from "../constants";
import { CustomerFormDialog } from "./customer-form-dialog";
import { CustomerCreditRail } from "./customer-credit-rail";
import { CustomerTradespeopleCard } from "./customer-tradespeople-card";
import { CustomerSalesChart } from "./customer-sales-chart";
import { CustomerPendingBillDialog } from "./customer-pending-bill-dialog";
import { CustomerPaymentDialog } from "./customer-payment-dialog";
import { CustomerStatementDialog, type StatementFilterValues } from "./customer-statement-dialog";
import { CustomerRecordDetailDialog, type CustomerDetailRecordSelection } from "./customer-record-detail-dialog";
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
    data: CustomerDetailsPayload; tab: "INVOICES" | "PAYMENTS" | "LEDGER" | "MESSAGES" | "ACTIVITIES" | "TREND";
    isEditOpen: boolean; isPendingBillOpen: boolean; isPaymentOpen: boolean; isStatementOpen: boolean;
    receiptOrder: PosOrderRecord | null; composerChannel: MessageChannel | null; composerBody?: string; composerOrder?: PosOrderRecord | null;
    attachStatementPdf?: boolean; statementFilters?: StatementFilterValues;
    selectedRecord: CustomerDetailRecordSelection;
  }>({ data: initialData, tab: "INVOICES", isEditOpen: false, isPendingBillOpen: false, isPaymentOpen: false, isStatementOpen: false, receiptOrder: null, composerChannel: null, composerOrder: null, selectedRecord: null });

  const { customer, invoices, activities = [], messageLogs = [], ledgerEntries = [] } = state.data;
  const sym = store?.currencySymbol || "Rs";
  const currentBalance = Number(customer.currentBalance) || 0;
  const creditLimit = Number(customer.creditLimit) || 0;
  const availableCredit = creditLimit > 0 ? Math.max(0, creditLimit - currentBalance) : null;
  const validInvoices = invoices.filter((o) => o.status !== "HOLD" && o.status !== "VOID");
  const unpaidInvoices = validInvoices.filter((o) => o.paymentStatus !== "PAID");
  const creditPayments = ledgerEntries.filter((l) => l.transactionType === "CREDIT");
  const totalSales = validInvoices.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const totalItems = validInvoices.reduce((s, o) => s + o.items.reduce((q, i) => q + (Number(i.quantity) || 0), 0), 0);
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:4000").replace(/\/api\/?$/, "");
  const { isWhatsappConnected } = useWhatsappConnection();
  const showWhatsapp = canSendWhatsapp(isWhatsappConnected, customer.whatsappNumber);

  const reloadDetails = async () => {
    const res = await fetchCustomerDetailsAction(customer.id);
    if (res.success && res.data) setState((p) => ({ ...p, data: res.data! }));
  };

  const { invoiceColumns, ledgerColumns, messageColumns, activityColumns } = buildCustomerDetailColumns({
    sym,
    showWhatsapp,
    onOpenOrder: (id) => router.push(ROUTES.ORDER_DETAILS(id)),
    onCollectPayment: () => setState((p) => ({ ...p, isPaymentOpen: true })),
    onSendWhatsappInvoice: (inv) => setState((p) => ({ ...p, composerChannel: "WHATSAPP", composerOrder: inv, composerBody: formatWhatsappInvoiceTable(inv, store) })),
    onPrintReceipt: (inv) => setState((p) => ({ ...p, receiptOrder: inv })),
  });

  const activeCount = state.tab === "INVOICES" ? `${invoices.length} invoice(s)` : state.tab === "PAYMENTS" ? `${creditPayments.length} payment(s)` : state.tab === "LEDGER" ? `${ledgerEntries.length} entry(s)` : state.tab === "MESSAGES" ? `${messageLogs.length} message(s)` : state.tab === "ACTIVITIES" ? `${activities.length} event(s)` : `${validInvoices.length} order(s)`;

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2">
        <div className="flex items-center gap-2.5"><PageBackButton href={ROUTES.CUSTOMERS} label="Back" /><h1 className="text-sm font-bold text-foreground">Customer 360° Workspace</h1></div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isStatementOpen: true }))}><GoogleIcon name="picture_as_pdf" className="text-sm text-destructive" /><span>Statement / History</span></Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isPendingBillOpen: true }))}><GoogleIcon name="add_circle" className="text-sm text-amber-600" /><span>Previous Bill</span></Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isPaymentOpen: true }))}><GoogleIcon name="payments" className="text-sm text-emerald-600" /><span>Collect Payment</span></Button>
          {showWhatsapp && (
            <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, composerChannel: "WHATSAPP", composerBody: currentBalance > 0 ? buildPendingReminderText(customer.name, currentBalance, sym, store, unpaidInvoices, ledgerEntries) : undefined }))}><GoogleIcon name="whatsapp" className="text-sm text-emerald-600" /><span>{currentBalance > 0 ? "Remind Bill" : "WhatsApp"}</span></Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isEditOpen: true }))}><GoogleIcon name="edit" className="text-sm" /><span>Edit</span></Button>
          <Button type="button" size="sm" onClick={() => router.push(`${ROUTES.POS}?customerId=${customer.id}`)}><GoogleIcon name="point_of_sale" className="text-sm" /><span>New Invoice</span></Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          <CustomerCreditRail customer={customer} currencySymbol={sym} />
          <CustomerTradespeopleCard
            customerId={customer.id}
            tradeSpecialty={customer.tradeSpecialty}
            linkedTradespeople={state.data.linkedTradespeople || []}
            linkedClients={state.data.linkedClients || []}
            availableTradespeople={state.data.availableTradespeople || []}
            referredOrdersCount={state.data.referredOrdersCount}
            referredTotalVolume={state.data.referredTotalVolume}
            currencySymbol={sym}
            onUpdated={reloadDetails}
          />
          <div className="grid grid-cols-2 gap-2">
            <Card className="p-2.5 bg-card border-border rounded-md flex items-center justify-between"><div><p className="text-[10px] text-muted-foreground uppercase font-semibold">Pending Balance</p><p className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${currentBalance > 0 ? "text-amber-600" : "text-emerald-600"}`}>{sym} {currentBalance.toFixed(2)}</p>{availableCredit !== null && <p className="text-[10px] font-mono text-muted-foreground">Avail: {sym} {availableCredit.toFixed(0)} / {creditLimit.toFixed(0)}</p>}</div><GoogleIcon name="account_balance_wallet" className="text-base text-amber-600" /></Card>
            <Card className="p-2.5 bg-card border-border rounded-md flex items-center justify-between"><div><p className="text-[10px] text-muted-foreground uppercase font-semibold">Total Sales</p><p className="text-sm font-bold font-mono text-primary tabular-nums mt-0.5">{sym} {totalSales.toFixed(2)}</p></div><GoogleIcon name="payments" className="text-base text-primary/70" /></Card>
            <Card className="p-2.5 bg-card border-border rounded-md flex items-center justify-between"><div><p className="text-[10px] text-muted-foreground uppercase font-semibold">Items Bought</p><p className="text-sm font-bold font-mono tabular-nums mt-0.5">{totalItems}</p></div><GoogleIcon name="inventory_2" className="text-base text-muted-foreground" /></Card>
            <Card className="p-2.5 bg-card border-border rounded-md flex items-center justify-between"><div><p className="text-[10px] text-muted-foreground uppercase font-semibold">Invoices</p><p className="text-sm font-bold font-mono tabular-nums mt-0.5">{invoices.length}</p></div><GoogleIcon name="receipt_long" className="text-base text-muted-foreground" /></Card>
          </div>
        </div>

        <div className="lg:col-span-8">
          <Card className="bg-card border-border rounded-md overflow-hidden">
            <div className="px-3 py-2 border-b border-border/60 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {CUSTOMER_DETAIL_SECTION_OPTIONS.map((opt) => (
                  <Button key={opt.value} type="button" size="sm" variant={state.tab === opt.value ? "default" : "ghost"} onClick={() => setState((p) => ({ ...p, tab: opt.value }))}>
                    <DynamicIcon name={opt.icon} className="text-xs" /><span>{opt.label}</span>
                  </Button>
                ))}
              </div>
              <span className="text-[11px] font-mono text-muted-foreground">{activeCount}</span>
            </div>
            {state.tab === "INVOICES" && <DataTable columns={invoiceColumns} data={invoices} keyExtractor={(inv) => inv.id} onRowClick={(inv) => router.push(ROUTES.ORDER_DETAILS(inv.id))} emptyState={{ icon: "receipt_long", title: "No invoices linked yet" }} />}
            {state.tab === "PAYMENTS" && <DataTable columns={ledgerColumns} data={creditPayments} keyExtractor={(l) => l.id} onRowClick={(l) => setState((p) => ({ ...p, selectedRecord: { kind: "LEDGER", item: l } }))} emptyState={{ icon: "payments", title: "No payments collected yet" }} />}
            {state.tab === "LEDGER" && <DataTable columns={ledgerColumns} data={ledgerEntries} keyExtractor={(l) => l.id} onRowClick={(l) => setState((p) => ({ ...p, selectedRecord: { kind: "LEDGER", item: l } }))} emptyState={{ icon: "account_balance_wallet", title: "No ledger transactions yet" }} />}
            {state.tab === "MESSAGES" && <DataTable columns={messageColumns} data={messageLogs} keyExtractor={(m) => m.id} onRowClick={(m) => setState((p) => ({ ...p, selectedRecord: { kind: "MESSAGE", item: m } }))} emptyState={{ icon: "chat", title: "No messages sent yet" }} />}
            {state.tab === "ACTIVITIES" && <DataTable columns={activityColumns} data={activities} keyExtractor={(a) => a.id} onRowClick={(a) => setState((p) => ({ ...p, selectedRecord: { kind: "ACTIVITY", item: a } }))} emptyState={{ icon: "history", title: "No activities recorded yet" }} />}
            {state.tab === "TREND" && <div className="p-3"><CustomerSalesChart invoices={invoices} currencySymbol={sym} /></div>}
          </Card>
        </div>
      </div>

      <CustomerFormDialog isOpen={state.isEditOpen} editingCustomer={customer} onClose={() => setState((p) => ({ ...p, isEditOpen: false }))} onSaved={reloadDetails} />
      <CustomerPendingBillDialog isOpen={state.isPendingBillOpen} customerId={customer.id} customerName={customer.name} currencySymbol={sym} onClose={() => setState((p) => ({ ...p, isPendingBillOpen: false }))} onSaved={reloadDetails} />
      <CustomerPaymentDialog isOpen={state.isPaymentOpen} customerId={customer.id} customerName={customer.name} currentBalance={currentBalance} currencySymbol={sym} unpaidInvoices={unpaidInvoices} paymentMethods={paymentMethods} onClose={() => setState((p) => ({ ...p, isPaymentOpen: false }))} onSaved={reloadDetails} />
      <CustomerStatementDialog
        isOpen={state.isStatementOpen}
        customerId={customer.id}
        customerName={customer.name}
        invoices={invoices}
        currencySymbol={sym}
        apiBase={apiBase}
        canSendWhatsapp={showWhatsapp}
        onClose={() => setState((p) => ({ ...p, isStatementOpen: false }))}
        onSendWhatsappPdf={(filters) =>
          setState((p) => ({
            ...p,
            composerChannel: "WHATSAPP",
            composerOrder: null,
            attachStatementPdf: true,
            statementFilters: filters,
            composerBody: `Hello ${customer.name}, please find attached your account statement (${store?.storeName || "Shop CRM"}). Current Balance: ${sym} ${currentBalance.toFixed(2)}.`,
          }))
        }
      />
      <CustomerRecordDetailDialog record={state.selectedRecord} currencySymbol={sym} onClose={() => setState((p) => ({ ...p, selectedRecord: null }))} onOpenOrder={(id) => router.push(ROUTES.ORDER_DETAILS(id))} />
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
        attachStatementPdf={state.attachStatementPdf}
        statementFilters={state.statementFilters as Record<string, unknown> | undefined}
        onClose={() => { setState((p) => ({ ...p, composerChannel: null, composerBody: undefined, composerOrder: null, attachStatementPdf: false, statementFilters: undefined })); void reloadDetails(); }}
      />
    </div>
  );
}
