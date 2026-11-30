import React from "react";
import { getStoreConfig } from "@/app/setup/actions";
import { fetchProductsMetadataAction } from "@/features/products/actions";
import { SettingsPageView } from "@/features/settings/components/settings-page-view";

export const metadata = {
  title: "Settings | Store POS",
  description: "Store identity, store locations, theme, and shortcut settings.",
};

export default async function SettingsPage() {
  const [store, metaRes] = await Promise.all([
    getStoreConfig(),
    fetchProductsMetadataAction(),
  ]);

  const locations = metaRes.success && metaRes.data ? metaRes.data.stockLocations : [];
  return <SettingsPageView store={store} locations={locations} />;
}
