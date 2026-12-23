"use server";

import { revalidatePath } from "next/cache";
import { apiClient, type ApiResponse } from "@/lib/api-client";
import { resolveAuditActor } from "@/features/products/actions/bulk-import-actions";
import type {
  CurrencyConfigItem,
  PaymentMethodConfigItem,
  PaymentMethodFormValues,
  TaxRuleFormValues,
  TaxRuleItem,
} from "../types/finance-config.types";

export async function fetchTaxRulesAction(): Promise<ApiResponse<TaxRuleItem[]>> {
  const res = await apiClient.graphql<{ taxRules: TaxRuleItem[] }>(
    `query TaxRules { taxRules { id name rate isInclusive isDefault isActive } }`
  );
  if (!res.success || !res.data?.taxRules) {
    return { success: false, error: res.success ? "Failed to load tax rules" : res.error };
  }
  return { success: true, data: res.data.taxRules };
}

export async function saveTaxRuleAction(input: TaxRuleFormValues & { id?: string }): Promise<ApiResponse<TaxRuleItem>> {
  const performedBy = await resolveAuditActor();
  const res = await apiClient.graphql<{ saveTaxRule: TaxRuleItem }>(
    `mutation SaveTaxRule($input: SaveTaxRuleInput!) { saveTaxRule(input: $input) { id name rate isInclusive isDefault isActive } }`,
    { input: { ...input, rate: String(input.rate ?? "0"), performedBy: { id: performedBy.id, name: performedBy.name, role: performedBy.role } } }
  );
  if (!res.success || !res.data?.saveTaxRule) {
    return { success: false, error: res.success ? "Failed to save tax rule" : res.error };
  }
  revalidatePath("/settings/taxes");
  revalidatePath("/pos");
  return { success: true, data: res.data.saveTaxRule };
}

export async function deleteTaxRuleAction(id: string): Promise<ApiResponse<TaxRuleItem>> {
  const performedBy = await resolveAuditActor();
  const res = await apiClient.graphql<{ deleteTaxRule: TaxRuleItem }>(
    `mutation DeleteTaxRule($id: String!, $performedBy: FinanceActorInput) { deleteTaxRule(id: $id, performedBy: $performedBy) { id } }`,
    { id, performedBy: { id: performedBy.id, name: performedBy.name, role: performedBy.role } }
  );
  if (!res.success || !res.data?.deleteTaxRule) {
    return { success: false, error: res.success ? "Failed to delete tax rule" : res.error };
  }
  revalidatePath("/settings/taxes");
  return { success: true, data: res.data.deleteTaxRule };
}

export async function fetchAllCurrenciesAction(): Promise<ApiResponse<CurrencyConfigItem[]>> {
  const res = await apiClient.graphql<{ allCurrencies: CurrencyConfigItem[] }>(
    `query AllCurrencies { allCurrencies { id code name symbol symbolPlacement decimalPlaces isDefault isEnabled } }`
  );
  if (!res.success || !res.data?.allCurrencies) {
    return { success: false, error: res.success ? "Failed to load currencies" : res.error };
  }
  return { success: true, data: res.data.allCurrencies };
}

export async function updateCurrencyConfigAction(input: {
  id: string;
  isEnabled?: boolean;
  isDefault?: boolean;
  symbolPlacement?: string;
  decimalPlaces?: number;
}): Promise<ApiResponse<CurrencyConfigItem>> {
  const performedBy = await resolveAuditActor();
  const res = await apiClient.graphql<{ updateCurrencyConfig: CurrencyConfigItem }>(
    `mutation UpdateCurrencyConfig($input: UpdateCurrencyConfigInput!) {
      updateCurrencyConfig(input: $input) { id code name symbol symbolPlacement decimalPlaces isDefault isEnabled }
    }`,
    { input: { ...input, performedBy: { id: performedBy.id, name: performedBy.name, role: performedBy.role } } }
  );
  if (!res.success || !res.data?.updateCurrencyConfig) {
    return { success: false, error: res.success ? "Failed to update currency" : res.error };
  }
  revalidatePath("/settings/taxes");
  revalidatePath("/pos");
  return { success: true, data: res.data.updateCurrencyConfig };
}

export async function fetchAllPaymentMethodsAction(): Promise<ApiResponse<PaymentMethodConfigItem[]>> {
  const res = await apiClient.graphql<{ allPaymentMethods: PaymentMethodConfigItem[] }>(
    `query AllPaymentMethods {
      allPaymentMethods { id code displayName icon isEnabled allowsChange requiresReference requiresCustomerReference surchargePercentage minTransactionAmount displayOrder }
    }`
  );
  if (!res.success || !res.data?.allPaymentMethods) {
    return { success: false, error: res.success ? "Failed to load payment methods" : res.error };
  }
  return { success: true, data: res.data.allPaymentMethods };
}

export async function savePaymentMethodAction(input: PaymentMethodFormValues & { id?: string }): Promise<ApiResponse<PaymentMethodConfigItem>> {
  const performedBy = await resolveAuditActor();
  const res = await apiClient.graphql<{ savePaymentMethod: PaymentMethodConfigItem }>(
    `mutation SavePaymentMethod($input: SavePaymentMethodInput!) {
      savePaymentMethod(input: $input) { id code displayName icon isEnabled allowsChange requiresReference requiresCustomerReference surchargePercentage minTransactionAmount displayOrder }
    }`,
    { input: { ...input, performedBy: { id: performedBy.id, name: performedBy.name, role: performedBy.role } } }
  );
  if (!res.success || !res.data?.savePaymentMethod) {
    return { success: false, error: res.success ? "Failed to save payment method" : res.error };
  }
  revalidatePath("/settings/payments");
  revalidatePath("/pos");
  return { success: true, data: res.data.savePaymentMethod };
}

export async function togglePaymentMethodAction(id: string, isEnabled: boolean): Promise<ApiResponse<PaymentMethodConfigItem>> {
  const performedBy = await resolveAuditActor();
  const res = await apiClient.graphql<{ togglePaymentMethod: PaymentMethodConfigItem }>(
    `mutation TogglePaymentMethod($id: String!, $isEnabled: Boolean!, $performedBy: FinanceActorInput) {
      togglePaymentMethod(id: $id, isEnabled: $isEnabled, performedBy: $performedBy) { id isEnabled }
    }`,
    { id, isEnabled, performedBy: { id: performedBy.id, name: performedBy.name, role: performedBy.role } }
  );
  if (!res.success || !res.data?.togglePaymentMethod) {
    return { success: false, error: res.success ? "Failed to toggle payment method" : res.error };
  }
  revalidatePath("/settings/payments");
  revalidatePath("/pos");
  return { success: true, data: res.data.togglePaymentMethod };
}
