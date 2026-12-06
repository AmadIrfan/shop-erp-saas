import React from "react";
import { SettingsTaxesView } from "@/features/settings/components/settings-taxes-view";
import { fetchAllCurrenciesAction, fetchTaxRulesAction } from "@/features/settings/actions/finance-config-actions";

export const dynamic = "force-dynamic";

export default async function SettingsTaxesPage() {
  const [taxRes, curRes] = await Promise.all([fetchTaxRulesAction(), fetchAllCurrenciesAction()]);
  return (
    <SettingsTaxesView
      initialTaxRules={taxRes.success && taxRes.data ? taxRes.data : []}
      initialCurrencies={curRes.success && curRes.data ? curRes.data : []}
    />
  );
}
