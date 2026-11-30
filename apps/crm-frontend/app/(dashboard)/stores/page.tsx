import React from "react";
import { fetchAllStoresAction } from "@/features/stores/actions";
import { StoresPageView } from "@/features/stores/components/stores-page-view";

export const metadata = {
  title: "Stores & Locations | Store POS",
  description: "Configure dynamic store locations in PostgreSQL.",
};

export default async function StoresPage() {
  const res = await fetchAllStoresAction();
  const initialStores = res.success && res.data ? res.data : [];
  return <StoresPageView initialStores={initialStores} />;
}
