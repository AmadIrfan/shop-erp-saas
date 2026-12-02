import React from "react";
import { getStoreConfig } from "@/app/setup/actions";
import { fetchKeyboardShortcutsAction } from "@/features/shortcuts/actions";
import { SettingsSystemView } from "@/features/settings/components/settings-system-view";

export const metadata = { title: "System & Diagnostics | Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsSystemPage() {
  const [store, scRes] = await Promise.all([
    getStoreConfig().catch(() => null),
    fetchKeyboardShortcutsAction(),
  ]);
  const shortcutsCount = scRes.success && scRes.data ? scRes.data.length : 0;
  return <SettingsSystemView store={store} shortcutsCount={shortcutsCount} />;
}
