import React from "react";
import { notFound } from "next/navigation";
import { fetchCustomerDetailsAction } from "@/features/customers/actions";
import { fetchPosMetadataAction } from "@/features/pos/actions";
import { CustomerDetailView } from "@/features/customers/components/customer-detail-view";

export const metadata = {
  title: "Customer Invoices | Store POS",
  description: "Customer profile and linked 10-digit POS invoices.",
};

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detailRes, metaRes] = await Promise.all([
    fetchCustomerDetailsAction(id),
    fetchPosMetadataAction(),
  ]);

  if (!detailRes.success || !detailRes.data) {
    notFound();
  }

  return (
    <CustomerDetailView
      initialData={detailRes.data}
      store={metaRes.success && metaRes.data ? metaRes.data.store : null}
      paymentMethods={metaRes.success && metaRes.data ? metaRes.data.paymentMethods : []}
    />
  );
}
