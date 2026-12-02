import React from "react";
import { getStoreConfig } from "@/app/setup/actions";
import { fetchProductsMetadataAction } from "@/features/products/actions";
import { SettingsStoreView } from "@/features/settings/components/settings-store-view";

export const metadata = { title: "Store Settings | Settings" };

export default async function SettingsStorePage() {
  const [store, metaRes] = await Promise.all([getStoreConfig(), fetchProductsMetadataAction()]);
  const locations = metaRes.success && metaRes.data ? metaRes.data.stockLocations : [];
  return <SettingsStoreView store={store} locations={locations} />;
}
