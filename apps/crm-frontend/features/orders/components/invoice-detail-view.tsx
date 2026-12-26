"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { PosReceiptDialog } from "@/features/pos/components/pos-receipt-dialog";
import { MessageComposerDialog, type MessageChannel } from "@/features/messaging/components/message-composer-dialog";
import { canSendWhatsapp, useWhatsappConnection } from "@/features/messaging/hooks/use-whatsapp-connection";
import { formatWhatsappInvoiceTable } from "@/features/messaging/constants/whatsapp-format";
import { formatLocalDateTime } from "@/lib/date-utils";
import { ROUTES } from "@/lib/routes";
import { InvoiceItemsTable } from "./invoice-items-table";
import { InvoicePaymentsTable } from "./invoice-payments-table";
import { InvoiceReturnsCard } from "./invoice-returns-card";
import { CollectInstallmentDialog } from "./collect-installment-dialog";
import { AssignCustomerDialog } from "./assign-customer-dialog";
import { ReturnOrderDialog } from "./return-order-dialog";
import type { PosOrderRecord, PosStoreInfo } from "@/features/pos/types";

export interface InvoiceDetailViewProps {
  order: PosOrderRecord;
  store: PosStoreInfo | null;
}

export function InvoiceDetailView({ order, store }: InvoiceDetailViewProps) {
  const router = useRouter();
  const [state, setState] = React.useState<{ isPrintOpen: boolean; isCollectOpen: boolean; isAssignOpen: boolean; isReturnOpen: boolean; composerChannel: MessageChannel | null }>({
    isPrintOpen: false, isCollectOpen: false, isAssignOpen: false, isReturnOpen: false, composerChannel: null,
  });
  const sym = store?.currencySymbol || "Rs";
  const { isWhatsappConnected } = useWhatsappConnection();
  const showWhatsapp = canSendWhatsapp(isWhatsappConnected, order.customer?.whatsappNumber);
  const paidAmt = Number(order.paidAmount) > 0 ? Number(order.paidAmount) : order.paymentStatus === "PAID" ? Number(order.total) : 0;
  const balanceDue = Number(order.balanceDue) > 0 ? Number(order.balanceDue) : Math.max(0, Number(order.total) - paidAmt);
  const returnedTotal = (order.returns || []).reduce((s, r) => s + (Number(r.totalRefund) || 0), 0);
  const netAfterReturns = Math.max(0, Number(order.total) - returnedTotal);

  const summaryText = formatWhatsappInvoiceTable(order, store);

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2.5">
        <div className="flex items-center gap-3">
          <PageBackButton href={ROUTES.ORDERS} label="Orders" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold font-mono text-foreground">Invoice #{order.orderNumber}</h1>
              <Badge variant="secondary" className="text-[10px]">{order.status}</Badge>
              {order.fulfillmentStatus && <Badge variant="outline" className="text-[10px]">{order.fulfillmentStatus}</Badge>}
            </div>
            <p className="text-xs text-muted-foreground">{formatLocalDateTime(order.createdAt)} • Store: {order.storeName}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {balanceDue > 0.01 && order.status !== "VOID" && order.status !== "HOLD" && (
            <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isCollectOpen: true }))}>
              <GoogleIcon name="payments" className="text-sm text-emerald-600" />
              <span>Collect Installment</span>
            </Button>
          )}
          {order.status !== "VOID" && order.status !== "HOLD" && order.status !== "RETURNED" && (
            <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isReturnOpen: true }))}>
              <GoogleIcon name="assignment_return" className="text-sm text-amber-600" />
              <span>Return / Credit</span>
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => {
            const base = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/?$/, "");
            window.open(`${base}/api/orders/${order.id}/pdf`, "_blank");
          }}><GoogleIcon name="picture_as_pdf" className="text-sm text-destructive" /><span>Download PDF</span></Button>
          {showWhatsapp && (
            <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, composerChannel: "WHATSAPP" }))}><GoogleIcon name="whatsapp" className="text-sm text-emerald-600" /><span>WhatsApp</span></Button>
          )}
          <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, isPrintOpen: true }))}><GoogleIcon name="print" className="text-sm" /><span>Print View</span></Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        <Card className="lg:col-span-4 p-3.5 bg-card border-border rounded-md space-y-2">
          <div className="flex items-center justify-between border-b border-border/60 pb-2 gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Customer Details</span>
            <div className="flex items-center gap-1">
              {order.status !== "VOID" && (
                <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isAssignOpen: true }))}>
                  {order.customer ? "Change" : "Assign Customer"}
                </Button>
              )}
              {order.customer && <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.CUSTOMER_DETAILS(order.customer!.id))}>View Profile</Button>}
            </div>
          </div>
          {order.customer ? (
            <div className="space-y-1 text-xs">
              <p className="font-bold text-sm text-foreground">{order.customer.name}</p>
              {order.customer.phone && <p className="font-mono text-muted-foreground">Phone: {order.customer.phone}</p>}
              {order.customer.whatsappNumber && <p className="font-mono text-emerald-600 dark:text-emerald-400">WhatsApp: {order.customer.whatsappNumber}</p>}
              {order.customer.cnic && <p className="font-mono text-muted-foreground">CNIC: {order.customer.cnic}</p>}
              {order.customer.email && <p className="text-muted-foreground">Email: {order.customer.email}</p>}
              {order.customer.address && <p className="text-muted-foreground pt-1">{order.customer.address}</p>}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Walk-in Customer</p>
          )}
          {order.tradesperson && (
            <div className="pt-2 mt-2 border-t border-border/60 text-xs flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Ordered By:</span>
              <Button type="button" variant="ghost" size="sm" onClick={() => router.push(ROUTES.CUSTOMER_DETAILS(order.tradesperson!.id))} className="h-auto p-0 font-semibold text-primary">
                {order.tradesperson.name} ({order.tradesperson.tradeSpecialty || "CONTRACTOR"})
              </Button>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-8 p-3.5 bg-card border-border rounded-md space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">Product Line Items ({order.items.length})</span>
          <InvoiceItemsTable items={order.items} currencySymbol={sym} />

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-border/60 text-xs">
            <div className="sm:col-span-7 space-y-1.5">
              <p className="font-bold uppercase text-[10px] text-muted-foreground">
                Payment Installments ({order.payments.length})
              </p>
              <InvoicePaymentsTable
                payments={order.payments}
                fallbackMethod={order.paymentMethod}
                currencySymbol={sym}
              />
              {order.notes && <p className="pt-1 text-muted-foreground italic">Note: {order.notes}</p>}
            </div>
            <div className="sm:col-span-5 space-y-1 font-mono">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{sym} {Number(order.subtotal).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>{sym} {Number(order.tax).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span>-{sym} {Number(order.discount).toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-sm pt-1 border-t border-border"><span>Total</span><span className="text-primary">{sym} {Number(order.total).toFixed(2)}</span></div>
              <div className="flex justify-between text-emerald-600"><span>Paid</span><span>{sym} {paidAmt.toFixed(2)}</span></div>
              {returnedTotal > 0 && <div className="flex justify-between text-amber-600"><span>Returned / Credited</span><span>-{sym} {returnedTotal.toFixed(2)}</span></div>}
              {returnedTotal > 0 && <div className="flex justify-between font-bold text-foreground border-t border-border/60 pt-1"><span>Net After Returns</span><span>{sym} {netAfterReturns.toFixed(2)}</span></div>}
              {balanceDue > 0.01 && <div className="flex justify-between font-bold text-amber-600"><span>Remaining Due</span><span>{sym} {balanceDue.toFixed(2)}</span></div>}
            </div>
          </div>
        </Card>
      </div>

      <InvoiceReturnsCard returns={order.returns || []} currencySymbol={sym} />

      <PosReceiptDialog order={state.isPrintOpen ? order : null} store={store} onClose={() => setState((p) => ({ ...p, isPrintOpen: false }))} />
      <CollectInstallmentDialog isOpen={state.isCollectOpen} orderId={order.id} orderNumber={order.orderNumber} balanceDue={balanceDue} currencySymbol={sym} onClose={() => setState((p) => ({ ...p, isCollectOpen: false }))} onCollected={() => router.refresh()} />
      <AssignCustomerDialog isOpen={state.isAssignOpen} orderId={order.id} orderNumber={order.orderNumber} currentCustomerId={order.customer?.id} onClose={() => setState((p) => ({ ...p, isAssignOpen: false }))} onAssigned={() => router.refresh()} />
      <ReturnOrderDialog isOpen={state.isReturnOpen} order={order} currencySymbol={sym} onClose={() => setState((p) => ({ ...p, isReturnOpen: false }))} onReturned={() => router.refresh()} />
      <MessageComposerDialog
        isOpen={Boolean(state.composerChannel)}
        initialChannel={state.composerChannel || "WHATSAPP"}
        customerId={order.customer?.id}
        orderId={order.id}
        customerName={order.customer?.name || "Customer"}
        phone={order.customer?.phone}
        whatsappNumber={order.customer?.whatsappNumber}
        email={order.customer?.email}
        storeName={store?.storeName}
        storePhone={store?.phone}
        invoiceNumber={order.orderNumber}
        totalAmount={`${sym} ${Number(order.total).toFixed(2)}`}
        paymentStatus={order.paymentStatus}
        invoiceSummary={summaryText}
        onClose={() => setState((p) => ({ ...p, composerChannel: null }))}
      />
    </div>
  );
}
