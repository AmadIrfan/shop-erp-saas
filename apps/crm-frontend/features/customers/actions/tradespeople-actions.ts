"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";

export async function linkCustomerTradespersonAction(input: {
  customerId: string;
  tradespersonId: string;
  roleLabel?: string;
}): Promise<ServerActionResult<{ id: string }>> {
  try {
    const res = await apiClient.graphql<{ linkCustomerTradesperson: { id: string } }>(
      `mutation LinkTradesperson($input: JSON!) { linkCustomerTradesperson(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.linkCustomerTradesperson) {
      return { success: false, error: !res.success ? res.error : "Failed to link tradesperson" };
    }
    revalidatePath(`/customers/${input.customerId}`);
    revalidatePath(`/customers/${input.tradespersonId}`);
    return { success: true, data: res.data.linkCustomerTradesperson };
  } catch (error) {
    return handleServerError(error, "Failed to link tradesperson");
  }
}

export async function unlinkCustomerTradespersonAction(
  customerId: string,
  tradespersonId: string
): Promise<ServerActionResult<{ success: boolean }>> {
  try {
    const res = await apiClient.graphql<{ unlinkCustomerTradesperson: { success: boolean } }>(
      `mutation UnlinkTradesperson($customerId: String!, $tradespersonId: String!) {
        unlinkCustomerTradesperson(customerId: $customerId, tradespersonId: $tradespersonId)
      }`,
      { customerId, tradespersonId },
      { silent: true }
    );
    if (!res.success) return { success: false, error: res.error };
    revalidatePath(`/customers/${customerId}`);
    revalidatePath(`/customers/${tradespersonId}`);
    return { success: true, data: { success: true } };
  } catch (error) {
    return handleServerError(error, "Failed to unlink tradesperson");
  }
}

export async function assignOrderTradespersonAction(
  orderId: string,
  tradespersonId?: string
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const res = await apiClient.graphql<{ assignOrderTradesperson: { id: string } }>(
      `mutation AssignOrderTradesperson($orderId: String!, $tradespersonId: String) {
        assignOrderTradesperson(orderId: $orderId, tradespersonId: $tradespersonId)
      }`,
      { orderId, tradespersonId: tradespersonId || undefined },
      { silent: true }
    );
    if (!res.success || !res.data?.assignOrderTradesperson) {
      return { success: false, error: !res.success ? res.error : "Failed to update tradesperson" };
    }
    revalidatePath(`/orders/${orderId}`);
    return { success: true, data: res.data.assignOrderTradesperson };
  } catch (error) {
    return handleServerError(error, "Failed to update tradesperson");
  }
}
