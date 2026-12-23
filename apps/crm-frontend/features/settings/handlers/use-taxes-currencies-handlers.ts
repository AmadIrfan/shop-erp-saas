"use client";

import type React from "react";
import { apiClient } from "@/lib/api-client";
import {
  deleteTaxRuleAction,
  fetchAllCurrenciesAction,
  fetchTaxRulesAction,
  saveTaxRuleAction,
  updateCurrencyConfigAction,
} from "../actions/finance-config-actions";
import type {
  CurrencyConfigItem,
  TaxesCurrenciesState,
  TaxRuleFormValues,
  TaxRuleItem,
} from "../types/finance-config.types";

export function useTaxesCurrenciesHandlers(
  setState: React.Dispatch<React.SetStateAction<TaxesCurrenciesState>>
) {
  const reloadAll = async () => {
    setState((p) => ({ ...p, isLoading: true }));
    const [taxRes, curRes] = await Promise.all([fetchTaxRulesAction(), fetchAllCurrenciesAction()]);
    setState((p) => ({
      ...p,
      isLoading: false,
      taxRules: taxRes.success && taxRes.data ? taxRes.data : p.taxRules,
      currencies: curRes.success && curRes.data ? curRes.data : p.currencies,
    }));
  };

  const handleOpenNewTax = () => setState((p) => ({ ...p, isTaxDialogOpen: true, editingTax: null }));
  const handleEditTax = (tax: TaxRuleItem) => setState((p) => ({ ...p, isTaxDialogOpen: true, editingTax: tax }));
  const handleCloseTax = () => setState((p) => ({ ...p, isTaxDialogOpen: false, editingTax: null }));

  const handleSaveTax = async (values: TaxRuleFormValues, id?: string) => {
    const res = await apiClient.execute(() => saveTaxRuleAction({ id, ...values, rate: String(values.rate ?? "0") }), {
      loadingMessage: id ? "Updating tax rule..." : "Creating tax rule...",
      successMessage: id ? "Tax rule updated" : "Tax rule created",
      toastId: "tax-rule-save",
    });
    if (res.success) {
      handleCloseTax();
      await reloadAll();
    }
  };

  const handleDeleteTax = async (tax: TaxRuleItem) => {
    const res = await apiClient.execute(() => deleteTaxRuleAction(tax.id), {
      loadingMessage: "Removing tax rule...",
      successMessage: `Removed ${tax.name}`,
      toastId: "tax-rule-del",
    });
    if (res.success) await reloadAll();
  };

  const handleSetDefaultCurrency = async (cur: CurrencyConfigItem) => {
    const res = await apiClient.execute(
      () => updateCurrencyConfigAction({ id: cur.id, isDefault: true, isEnabled: true }),
      {
        loadingMessage: `Setting ${cur.code} as default...`,
        successMessage: `${cur.code} (${cur.symbol}) is now the default store currency`,
        toastId: "currency-default",
      }
    );
    if (res.success) await reloadAll();
  };

  const handleToggleCurrency = async (cur: CurrencyConfigItem) => {
    const res = await apiClient.execute(
      () => updateCurrencyConfigAction({ id: cur.id, isEnabled: !cur.isEnabled }),
      {
        loadingMessage: `${cur.isEnabled ? "Disabling" : "Enabling"} ${cur.code}...`,
        successMessage: `${cur.code} ${cur.isEnabled ? "disabled" : "enabled"}`,
        toastId: "currency-toggle",
      }
    );
    if (res.success) await reloadAll();
  };

  const handleSetDefaultTax = async (tax: TaxRuleItem) => {
    const res = await apiClient.execute(
      () => saveTaxRuleAction({ id: tax.id, name: tax.name, rate: String(tax.rate), isInclusive: tax.isInclusive, isDefault: true }),
      {
        loadingMessage: `Setting ${tax.name} as default...`,
        successMessage: `${tax.name} is now the default store tax`,
        toastId: "tax-default",
      }
    );
    if (res.success) await reloadAll();
  };

  const handleToggleTaxMode = async (tax: TaxRuleItem) => {
    const nextInclusive = !tax.isInclusive;
    const res = await apiClient.execute(
      () => saveTaxRuleAction({ id: tax.id, name: tax.name, rate: String(tax.rate), isInclusive: nextInclusive, isDefault: tax.isDefault }),
      {
        loadingMessage: `Updating ${tax.name}...`,
        successMessage: `${tax.name} set to ${nextInclusive ? "Included" : "Excluded"}`,
        toastId: "tax-mode-toggle",
      }
    );
    if (res.success) await reloadAll();
  };

  return {
    reloadAll,
    handleOpenNewTax,
    handleEditTax,
    handleCloseTax,
    handleSaveTax,
    handleDeleteTax,
    handleSetDefaultTax,
    handleToggleTaxMode,
    handleSetDefaultCurrency,
    handleToggleCurrency,
  };
}
