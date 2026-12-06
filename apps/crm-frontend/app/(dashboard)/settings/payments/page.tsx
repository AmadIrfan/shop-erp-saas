import React from "react";
import { SettingsPaymentsView } from "@/features/settings/components/settings-payments-view";
import { fetchAllPaymentMethodsAction } from "@/features/settings/actions/finance-config-actions";

export const dynamic = "force-dynamic";

export default async function SettingsPaymentsPage() {
  const res = await fetchAllPaymentMethodsAction();
  return <SettingsPaymentsView initialMethods={res.success && res.data ? res.data : []} />;
}
