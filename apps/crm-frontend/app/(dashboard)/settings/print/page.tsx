import React from "react";
import { getStoreConfig } from "@/app/setup/actions";
import { SettingsPrintView } from "@/features/settings/components/settings-print-view";

export const metadata = { title: "Print Settings | Settings" };

export default async function SettingsPrintPage() {
  const store = await getStoreConfig();
  return <SettingsPrintView store={store} />;
}
