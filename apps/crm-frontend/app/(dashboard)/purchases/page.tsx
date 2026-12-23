import React from "react";
import { fetchPosMetadataAction } from "@/features/pos/actions";
import { fetchProductsAction } from "@/features/products/actions";
import { fetchPurchaseOrdersAction, fetchSuppliersAction } from "@/features/purchasing/actions";
import { PurchasesView } from "@/features/purchasing/components/purchases-view";

export const dynamic = "force-dynamic";

export default async function PurchasesPage() {
  const [poRes, supRes, prodRes, metaRes] = await Promise.all([
    fetchPurchaseOrdersAction(), fetchSuppliersAction(), fetchProductsAction(), fetchPosMetadataAction(),
  ]);
  const sym = metaRes.success && metaRes.data?.store?.currencySymbol ? metaRes.data.store.currencySymbol : "Rs";
  return (
    <PurchasesView
      initialOrders={poRes.success && poRes.data ? poRes.data : []}
      suppliers={supRes.success && supRes.data ? supRes.data : []}
      products={prodRes.success && prodRes.data ? prodRes.data : []}
      locations={metaRes.success && metaRes.data?.locations ? metaRes.data.locations : []}
      currencySymbol={sym}
    />
  );
}
