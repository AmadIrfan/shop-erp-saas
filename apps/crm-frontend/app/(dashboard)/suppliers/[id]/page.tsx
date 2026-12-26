import React from "react";
import { notFound } from "next/navigation";
import { fetchPosMetadataAction } from "@/features/pos/actions";
import { fetchSupplierDetailAction } from "@/features/purchasing/actions";
import { SupplierDetailView } from "@/features/purchasing/components/supplier-detail-view";

export const dynamic = "force-dynamic";

export default async function SupplierDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detailRes, metaRes] = await Promise.all([fetchSupplierDetailAction(id), fetchPosMetadataAction()]);
  if (!detailRes.success || !detailRes.data) notFound();
  const sym = metaRes.success && metaRes.data?.store?.currencySymbol ? metaRes.data.store.currencySymbol : "Rs";
  const paymentMethods = metaRes.success && metaRes.data?.paymentMethods ? metaRes.data.paymentMethods : [];
  return <SupplierDetailView initialDetail={detailRes.data} currencySymbol={sym} paymentMethods={paymentMethods} />;
}
