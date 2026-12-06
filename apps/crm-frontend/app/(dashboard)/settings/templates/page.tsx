import React from "react";
import { SettingsTemplatesView } from "@/features/messaging/components/settings-templates-view";
import { fetchMessageTemplatesAction } from "@/features/messaging/actions/template-actions";

export const dynamic = "force-dynamic";

export default async function SettingsTemplatesPage() {
  const res = await fetchMessageTemplatesAction();
  return <SettingsTemplatesView initialTemplates={res.success && res.data ? res.data : []} />;
}
