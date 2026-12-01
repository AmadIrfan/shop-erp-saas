import React from "react";
import { fetchOrdersAction, fetchPosMetadataAction } from "@/features/pos/actions";
import { FulfillmentPageView } from "@/features/fulfillment/components/fulfillment-page-view";

export const metadata = {
  title: "Order Collection & Delivery | Store POS",
  description: "Pick order items, mark ready to deliver, and collect payment on delivery.",
};

export default async function FulfillmentPage() {
  const [ordersRes, metaRes] = await Promise.all([
    fetchOrdersAction("ALL"),
    fetchPosMetadataAction(),
  ]);
  const initialOrders = ordersRes.success && ordersRes.data ? ordersRes.data : [];
  const paymentMethods = metaRes.success && metaRes.data ? metaRes.data.paymentMethods : [];
  const store = metaRes.success && metaRes.data ? metaRes.data.store : null;
  return <FulfillmentPageView initialOrders={initialOrders} paymentMethods={paymentMethods} store={store} />;
}
