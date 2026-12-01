import React from "react";
import { getStoreConfig } from "@/app/setup/actions";
import { fetchOrdersAction } from "@/features/pos/actions";
import { OrdersPageView } from "@/features/orders/components/orders-page-view";

export const metadata = {
  title: "Orders & Invoices | Store POS",
  description: "View POS invoices, held bills, split tenders, and void/restore stock.",
};

export default async function OrdersPage() {
  const [ordersRes, store] = await Promise.all([
    fetchOrdersAction("ALL"),
    getStoreConfig(),
  ]);
  const initialOrders = ordersRes.success && ordersRes.data ? ordersRes.data : [];
  return <OrdersPageView initialOrders={initialOrders} store={store} />;
}
