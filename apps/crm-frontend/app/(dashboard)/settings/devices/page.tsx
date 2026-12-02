import React from "react";
import { getStoreConfig } from "@/app/setup/actions";
import { SettingsDevicesView } from "@/features/settings/components/settings-devices-view";

export const metadata = { title: "Devices & Hardware | Settings" };

export default async function SettingsDevicesPage() {
  const store = await getStoreConfig();
  return <SettingsDevicesView store={store} />;
}
