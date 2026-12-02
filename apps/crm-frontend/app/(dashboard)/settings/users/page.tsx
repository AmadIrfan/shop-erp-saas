import React from "react";
import { fetchStoreUsersAction } from "@/features/settings/actions/users-actions";
import { SettingsUsersView } from "@/features/settings/components/settings-users-view";

export const metadata = { title: "Users & Staff | Settings" };

export default async function SettingsUsersPage() {
  const res = await fetchStoreUsersAction();
  return <SettingsUsersView initialUsers={res.success && res.data ? res.data : []} />;
}
