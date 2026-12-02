import React from "react";
import { fetchGlobalActivitiesAction } from "@/features/settings/actions";
import { SettingsActivityView } from "@/features/settings/components/settings-activity-view";

export const metadata = { title: "Activity Log | Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsActivityPage() {
  const res = await fetchGlobalActivitiesAction("ALL");
  return <SettingsActivityView initialActivities={res.success && res.data ? res.data : []} />;
}
