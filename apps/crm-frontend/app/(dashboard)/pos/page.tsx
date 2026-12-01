import React from "react";
import { fetchProductsAction, fetchProductsMetadataAction } from "@/features/products/actions";
import { fetchOrdersAction, fetchPosMetadataAction } from "@/features/pos/actions";
import { PosTerminalView } from "@/features/pos/components/pos-terminal-view";

export const metadata = {
  title: "POS Terminal | Store POS",
  description: "Barcode scan, search popup, category tabs, quantity modal, split tenders, and 80mm thermal receipts.",
};

export default async function PosPage() {
  const [prodsRes, catalogMetaRes, metaRes, heldRes] = await Promise.all([
    fetchProductsAction(),
    fetchProductsMetadataAction(),
    fetchPosMetadataAction(),
    fetchOrdersAction("HOLD"),
  ]);

  const initialProducts = prodsRes.success && prodsRes.data ? prodsRes.data : [];
  const categories = catalogMetaRes.success && catalogMetaRes.data ? catalogMetaRes.data.categories : [];
  const meta = metaRes.success && metaRes.data
    ? metaRes.data
    : { locations: [], paymentMethods: [], denominations: [], store: null };
  const initialHeldOrders = heldRes.success && heldRes.data ? heldRes.data : [];

  return (
    <PosTerminalView
      initialProducts={initialProducts}
      categories={categories}
      metadata={meta}
      initialHeldOrders={initialHeldOrders}
    />
  );
}
