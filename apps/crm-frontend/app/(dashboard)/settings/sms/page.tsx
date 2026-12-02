import React from "react";
import { getStoreConfig } from "@/app/setup/actions";
import { SettingsSmsView } from "@/features/settings/components/settings-sms-view";

export const metadata = { title: "SMS Gateway | Settings" };

export default async function SettingsSmsPage() {
  const store = await getStoreConfig();
  return <SettingsSmsView initialGatewayUrl={store?.smsGatewayUrl} />;
}
