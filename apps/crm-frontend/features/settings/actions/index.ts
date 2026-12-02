"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import type { StoreMetadataSummary } from "@/features/dashboard/types";

export type InvoiceNumberFormat = "SERIAL" | "DATE_BASED";
export type CustomerUniquenessRule = "PHONE_OR_CNIC" | "CNIC_REQUIRED" | "PHONE_REQUIRED";

export async function updateStoreBillingRulesAction(input: {
  invoiceNumberFormat: InvoiceNumberFormat;
  customerUniquenessRule: CustomerUniquenessRule;
  defaultCountryCode?: string;
}): Promise<ServerActionResult<StoreMetadataSummary>> {
  try {
    const res = await apiClient.graphql<{ updateStoreBillingRules: StoreMetadataSummary }>(
      `mutation UpdateStoreBillingRules($input: JSON!) { updateStoreBillingRules(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.updateStoreBillingRules) {
      return { success: false, error: !res.success ? res.error : "Failed to save billing rules" };
    }
    revalidatePath("/settings/store");
    revalidatePath("/pos");
    return { success: true, data: res.data.updateStoreBillingRules };
  } catch (error) {
    return handleServerError(error, "Failed to save billing rules");
  }
}

export async function updateMyProfileAction(input: {
  userId: string;
  name: string;
  pinCode?: string;
}): Promise<ServerActionResult<{ id: string; name: string; email: string; role: string }>> {
  try {
    const res = await apiClient.graphql<{ updateUserProfile: { id: string; name: string; email: string; role: string } }>(
      `mutation UpdateUserProfile($userId: String!, $name: String!, $pinCode: String) { updateUserProfile(userId: $userId, name: $name, pinCode: $pinCode) }`,
      input,
      { silent: true }
    );
    if (!res.success || !res.data?.updateUserProfile) {
      return { success: false, error: !res.success ? res.error : "Failed to update profile" };
    }
    revalidatePath("/settings/profile");
    return { success: true, data: res.data.updateUserProfile };
  } catch (error) {
    return handleServerError(error, "Failed to update profile");
  }
}

export async function updatePrintAndDeviceSettingsAction(input: {
  defaultPrintFormat: string;
  invoiceCodeType?: string;
  printCopies?: number;
  showStorePhone?: boolean;
  showTaxNumber?: boolean;
  showCashierName?: boolean;
  showInvoiceNotes?: boolean;
  autoPrintReceipt: boolean;
  receiptHeader?: string;
  receiptFooter?: string;
  barcodePrefix?: string;
  barcodeSuffix: string;
  thermalPrinterName?: string;
  thermalPaperWidth: string;
  a4PrinterName?: string;
}): Promise<ServerActionResult<StoreMetadataSummary>> {
  try {
    const res = await apiClient.graphql<{ updatePrintAndDeviceSettings: StoreMetadataSummary }>(
      `mutation UpdatePrintAndDeviceSettings($input: JSON!) { updatePrintAndDeviceSettings(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.updatePrintAndDeviceSettings) {
      return { success: false, error: !res.success ? res.error : "Failed to save print/device settings" };
    }
    revalidatePath("/settings/print");
    revalidatePath("/settings/devices");
    revalidatePath("/pos");
    return { success: true, data: res.data.updatePrintAndDeviceSettings };
  } catch (error) {
    return handleServerError(error, "Failed to save print/device settings");
  }
}

export interface GlobalActivityItem {
  id: string;
  module: "CUSTOMER" | "PRODUCT" | "CATEGORY" | "SYSTEM";
  entityName: string;
  actionType: string;
  fieldName?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  notes?: string | null;
  performedByName: string;
  createdAt: string;
}

export async function fetchGlobalActivitiesAction(module = "ALL"): Promise<ServerActionResult<GlobalActivityItem[]>> {
  try {
    const res = await apiClient.graphql<{ globalActivities: GlobalActivityItem[] }>(
      `query GlobalActivities($module: String) { globalActivities(module: $module) }`,
      { module },
      { silent: true }
    );
    if (!res.success || !res.data?.globalActivities) {
      return { success: false, error: !res.success ? res.error : "Failed to load activity log" };
    }
    return { success: true, data: res.data.globalActivities };
  } catch (error) {
    return handleServerError(error, "Failed to load activity log");
  }
}
