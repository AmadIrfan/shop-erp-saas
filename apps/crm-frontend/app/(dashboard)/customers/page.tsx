import React from "react";
import { fetchCustomersDirectoryAction } from "@/features/customers/actions";
import { fetchPosMetadataAction } from "@/features/pos/actions";
import { CustomersPageView } from "@/features/customers/components/customers-page-view";

export const metadata = {
  title: "Customers | Store POS",
  description: "Customer directory and linked 10-digit POS invoices.",
};

export default async function CustomersPage() {
  const [custRes, metaRes] = await Promise.all([
    fetchCustomersDirectoryAction(),
    fetchPosMetadataAction(),
  ]);

  const initialCustomers = custRes.success && custRes.data ? custRes.data : [];
  const currencySymbol = metaRes.success && metaRes.data?.store?.currencySymbol ? metaRes.data.store.currencySymbol : "Rs";

  return <CustomersPageView initialCustomers={initialCustomers} currencySymbol={currencySymbol} />;
}
