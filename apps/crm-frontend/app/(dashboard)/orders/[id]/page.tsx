import React from "react";
import { notFound } from "next/navigation";
import { fetchOrderDetailsAction, fetchPosMetadataAction } from "@/features/pos/actions";
import { InvoiceDetailView } from "@/features/orders/components/invoice-detail-view";

export const metadata = {
  title: "Invoice Details | Store POS",
  description: "Full-page invoice view with product items, payments, and customer messaging.",
};

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [orderRes, metaRes] = await Promise.all([
    fetchOrderDetailsAction(id),
    fetchPosMetadataAction(),
  ]);

  if (!orderRes.success || !orderRes.data) {
    notFound();
  }

  return <InvoiceDetailView order={orderRes.data} store={metaRes.success && metaRes.data ? metaRes.data.store : null} />;
}
