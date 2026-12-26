import React from "react";
import { fetchPosMetadataAction } from "@/features/pos/actions";
import { fetchSuppliersAction } from "@/features/purchasing/actions";
import { SuppliersView } from "@/features/purchasing/components/suppliers-view";

export const dynamic = "force-dynamic";

export default async function SuppliersPage() {
  const [supRes, metaRes] = await Promise.all([fetchSuppliersAction(), fetchPosMetadataAction()]);
  const sym = metaRes.success && metaRes.data?.store?.currencySymbol ? metaRes.data.store.currencySymbol : "Rs";
  const paymentMethods = metaRes.success && metaRes.data?.paymentMethods ? metaRes.data.paymentMethods : [];
  return (
    <SuppliersView
      initialSuppliers={supRes.success && supRes.data ? supRes.data : []}
      currencySymbol={sym}
      paymentMethods={paymentMethods}
    />
  );
}
