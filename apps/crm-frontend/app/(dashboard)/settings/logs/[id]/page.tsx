import React from "react";
import { fetchSystemLogByIdAction, SystemLogDetailView } from "@/features/system-logs";

export const metadata = { title: "Log Details | Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsLogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await fetchSystemLogByIdAction(id);
  const log = res.success && res.data ? res.data : null;

  return <SystemLogDetailView log={log} />;
}
