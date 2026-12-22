import React from "react";
import { fetchSystemLogsAction, SystemLogsView } from "@/features/system-logs";
import { EMPTY_LOGS_SUMMARY } from "@/features/system-logs/constants";

export const metadata = { title: "System Logs | Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsLogsPage() {
  const res = await fetchSystemLogsAction({ limit: 200 });
  const initialData =
    res.success && res.data
      ? res.data
      : { items: [], total: 0, summary: EMPTY_LOGS_SUMMARY };

  return <SystemLogsView initialData={initialData} />;
}
