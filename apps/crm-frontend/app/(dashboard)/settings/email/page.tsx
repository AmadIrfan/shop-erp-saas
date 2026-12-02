import React from "react";
import { fetchEmailAccountsAction } from "@/features/settings/actions/email-actions";
import { SettingsEmailView } from "@/features/settings/components/settings-email-view";

export const metadata = { title: "Email Accounts | Settings" };

export default async function SettingsEmailPage() {
  const res = await fetchEmailAccountsAction();
  return <SettingsEmailView initialAccounts={res.success && res.data ? res.data : []} />;
}
