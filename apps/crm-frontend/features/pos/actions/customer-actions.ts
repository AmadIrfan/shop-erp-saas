"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import { resolveAuditActor } from "@/features/products/actions/bulk-import-actions";
import type { PosCustomerRecord, PosOrderRecord } from "../types";

export async function savePosDraftSilentAction(input: {
  heldOrderId?: string;
  storeLocationId: string;
  customerId?: string;
  draftTitle?: string;
  discount?: number;
  notes?: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitType: "PRIMARY" | "LOOSE";
    unitSymbol: string;
    unitPrice: number;
    taxRate?: number;
  }>;
}): Promise<ServerActionResult<PosOrderRecord>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ createPosOrder: PosOrderRecord }>(
      `mutation CreatePosOrder($input: JSON!) { createPosOrder(input: $input) }`,
      { input: { ...input, status: "HOLD", payments: [], performedBy } },
      { silent: true }
    );
    if (!res.success || !res.data?.createPosOrder) {
      return { success: false, error: !res.success ? res.error : "Failed to save draft" };
    }
    return { success: true, data: res.data.createPosOrder };
  } catch (error) {
    return handleServerError(error, "Failed to save draft");
  }
}

export async function searchPosCustomersAction(query?: string): Promise<ServerActionResult<PosCustomerRecord[]>> {
  try {
    const res = await apiClient.graphql<{ posCustomers: PosCustomerRecord[] }>(
      `query PosCustomers($query: String) { posCustomers(query: $query) }`,
      { query },
      { silent: true }
    );
    if (!res.success || !res.data?.posCustomers) {
      return { success: false, error: !res.success ? res.error : "Failed to load customers" };
    }
    return { success: true, data: res.data.posCustomers };
  } catch (error) {
    return handleServerError(error, "Failed to load customers");
  }
}

export async function upsertPosCustomerAction(input: {
  id?: string;
  name: string;
  phone?: string;
  cnic?: string;
  email?: string;
}): Promise<ServerActionResult<PosCustomerRecord>> {
  try {
    const res = await apiClient.graphql<{ upsertPosCustomer: PosCustomerRecord }>(
      `mutation UpsertPosCustomer($input: JSON!) { upsertPosCustomer(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.upsertPosCustomer) {
      return { success: false, error: !res.success ? res.error : "Failed to save customer" };
    }
    return { success: true, data: res.data.upsertPosCustomer };
  } catch (error) {
    return handleServerError(error, "Failed to save customer");
  }
}

export async function assignOrderCustomerAction(
  orderId: string,
  customerId: string
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ assignOrderCustomer: { id: string } }>(
      `mutation AssignOrderCustomer($orderId: String!, $customerId: String!, $performedBy: JSON!) {
        assignOrderCustomer(orderId: $orderId, customerId: $customerId, performedBy: $performedBy)
      }`,
      { orderId, customerId, performedBy },
      { silent: true }
    );
    if (!res.success || !res.data?.assignOrderCustomer) {
      return { success: false, error: !res.success ? res.error : "Failed to assign customer" };
    }
    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/customers");
    revalidatePath(`/customers/${customerId}`);
    return { success: true, data: res.data.assignOrderCustomer };
  } catch (error) {
    return handleServerError(error, "Failed to assign customer");
  }
}

export async function fetchCustomerTradespersonLinksAction(personId: string): Promise<
  ServerActionResult<{
    linkedTradespeople: Array<{ id: string; name: string; tradeSpecialty: string }>;
    availableTradespeople: Array<{ id: string; name: string; tradeSpecialty?: string | null }>;
  }>
> {
  try {
    const res = await apiClient.graphql<{
      customerTradespersonLinks: {
        linkedTradespeople: Array<{ id: string; name: string; tradeSpecialty: string }>;
        availableTradespeople: Array<{ id: string; name: string; tradeSpecialty?: string | null }>;
      };
    }>(
      `query CustomerTradespersonLinks($personId: String!) { customerTradespersonLinks(personId: $personId) }`,
      { personId },
      { silent: true }
    );
    if (!res.success || !res.data?.customerTradespersonLinks) {
      return { success: false, error: !res.success ? res.error : "Failed to load tradespeople" };
    }
    return { success: true, data: res.data.customerTradespersonLinks };
  } catch (error) {
    return handleServerError(error, "Failed to load tradespeople");
  }
}

export interface FulfillmentHistoryEntry {
  id: string;
  orderId: string;
  fromStatus?: string | null;
  toStatus: string;
  performedByName: string;
  notes?: string | null;
  createdAt: string;
}

export async function fetchOrderFulfillmentHistoryAction(
  orderId: string
): Promise<ServerActionResult<FulfillmentHistoryEntry[]>> {
  try {
    const res = await apiClient.graphql<{ orderFulfillmentHistory: FulfillmentHistoryEntry[] }>(
      `query OrderFulfillmentHistory($orderId: String!) { orderFulfillmentHistory(orderId: $orderId) }`,
      { orderId },
      { silent: true }
    );
    if (!res.success || !res.data?.orderFulfillmentHistory) {
      return { success: false, error: !res.success ? res.error : "Failed to load history" };
    }
    return { success: true, data: res.data.orderFulfillmentHistory };
  } catch (error) {
    return handleServerError(error, "Failed to load history");
  }
}

export async function createSalesReturnAction(input: {
  orderId: string;
  refundMethod: "CASH" | "CUSTOMER_CREDIT";
  reason?: string;
  items: Array<{ orderItemId: string; quantity: number }>;
}): Promise<ServerActionResult<{ id: string; returnNumber: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ createSalesReturn: { id: string; returnNumber: string } }>(
      `mutation CreateSalesReturn($input: JSON!) { createSalesReturn(input: $input) }`,
      { input: { ...input, performedBy } },
      { silent: true }
    );
    if (!res.success || !res.data?.createSalesReturn) {
      return { success: false, error: !res.success ? res.error : "Failed to process return" };
    }
    revalidatePath("/orders");
    revalidatePath(`/orders/${input.orderId}`);
    revalidatePath("/products");
    revalidatePath("/customers");
    return { success: true, data: res.data.createSalesReturn };
  } catch (error) {
    return handleServerError(error, "Failed to process return");
  }
}
