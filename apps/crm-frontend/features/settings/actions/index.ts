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
    revalidatePath("/settings");
    revalidatePath("/pos");
    return { success: true, data: res.data.updateStoreBillingRules };
  } catch (error) {
    return handleServerError(error, "Failed to save billing rules");
  }
}
