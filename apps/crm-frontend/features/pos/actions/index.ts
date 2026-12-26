"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import { resolveAuditActor } from "@/features/products/actions/bulk-import-actions";
import type { PosMetadataPayload, PosOrderRecord } from "../types";

export async function fetchPosMetadataAction(): Promise<ServerActionResult<PosMetadataPayload>> {
  try {
    const res = await apiClient.graphql<{ posMetadata: PosMetadataPayload }>(
      `query PosMetadata { posMetadata }`,
      undefined,
      { silent: true }
    );
    if (!res.success || !res.data?.posMetadata) {
      return { success: false, error: !res.success ? res.error : "Failed to load POS metadata" };
    }
    return { success: true, data: res.data.posMetadata };
  } catch (error) {
    return handleServerError(error, "Failed to load POS metadata");
  }
}

export async function fetchOrdersAction(status = "ALL"): Promise<ServerActionResult<PosOrderRecord[]>> {
  try {
    const res = await apiClient.graphql<{ orders: PosOrderRecord[] }>(
      `query Orders($status: String) { orders(status: $status) }`,
      { status },
      { silent: true }
    );
    if (!res.success || !res.data?.orders) {
      return { success: false, error: !res.success ? res.error : "Failed to load orders" };
    }
    return { success: true, data: res.data.orders };
  } catch (error) {
    return handleServerError(error, "Failed to load orders");
  }
}

export async function fetchOrderDetailsAction(id: string): Promise<ServerActionResult<PosOrderRecord>> {
  try {
    const res = await apiClient.graphql<{ orderDetails: PosOrderRecord }>(
      `query OrderDetails($id: String!) { orderDetails(id: $id) }`,
      { id },
      { silent: true }
    );
    if (!res.success || !res.data?.orderDetails) {
      return { success: false, error: !res.success ? res.error : "Invoice not found" };
    }
    return { success: true, data: res.data.orderDetails };
  } catch (error) {
    return handleServerError(error, "Failed to load invoice");
  }
}

export async function createPosOrderAction(input: {
  heldOrderId?: string;
  storeLocationId: string;
  customerId?: string;
  tradespersonId?: string;
  draftTitle?: string;
  status: "COMPLETED" | "PENDING_PAYMENT" | "HOLD";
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
  payments: Array<{ paymentMethodCode: string; amount: number; reference?: string }>;
}): Promise<ServerActionResult<PosOrderRecord>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ createPosOrder: PosOrderRecord }>(
      `mutation CreatePosOrder($input: JSON!) { createPosOrder(input: $input) }`,
      { input: { ...input, performedBy } },
      { silent: true }
    );
    if (!res.success || !res.data?.createPosOrder) {
      return { success: false, error: !res.success ? res.error : "Failed to save order" };
    }
    revalidatePath("/pos");
    revalidatePath("/orders");
    revalidatePath("/products");
    return { success: true, data: res.data.createPosOrder };
  } catch (error) {
    return handleServerError(error, "Failed to save order");
  }
}

export async function voidPosOrderAction(
  orderId: string,
  reason: string
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ voidPosOrder: { id: string } }>(
      `mutation VoidPosOrder($orderId: String!, $reason: String!, $performedBy: JSON!) {
        voidPosOrder(orderId: $orderId, reason: $reason, performedBy: $performedBy)
      }`,
      { orderId, reason, performedBy },
      { silent: true }
    );
    if (!res.success || !res.data?.voidPosOrder) {
      return { success: false, error: !res.success ? res.error : "Failed to void order" };
    }
    revalidatePath("/orders");
    revalidatePath("/products");
    return { success: true, data: res.data.voidPosOrder };
  } catch (error) {
    return handleServerError(error, "Failed to void order");
  }
}

export async function toggleOrderItemCollectedAction(
  itemId: string,
  isCollected: boolean
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ toggleOrderItemCollected: { id: string } }>(
      `mutation ToggleOrderItemCollected($itemId: String!, $isCollected: Boolean!, $performedBy: JSON!) {
        toggleOrderItemCollected(itemId: $itemId, isCollected: $isCollected, performedBy: $performedBy)
      }`,
      { itemId, isCollected, performedBy },
      { silent: true }
    );
    if (!res.success || !res.data?.toggleOrderItemCollected) {
      return { success: false, error: !res.success ? res.error : "Failed to update item" };
    }
    revalidatePath("/fulfillment");
    revalidatePath("/orders");
    return { success: true, data: res.data.toggleOrderItemCollected };
  } catch (error) {
    return handleServerError(error, "Failed to update item");
  }
}

export async function updateOrderFulfillmentStatusAction(
  orderId: string,
  fulfillmentStatus: "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED" | "ARCHIVED"
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ updateOrderFulfillmentStatus: { id: string } }>(
      `mutation UpdateOrderFulfillmentStatus($orderId: String!, $fulfillmentStatus: String!, $performedBy: JSON!) {
        updateOrderFulfillmentStatus(orderId: $orderId, fulfillmentStatus: $fulfillmentStatus, performedBy: $performedBy)
      }`,
      { orderId, fulfillmentStatus, performedBy },
      { silent: true }
    );
    if (!res.success || !res.data?.updateOrderFulfillmentStatus) {
      return { success: false, error: !res.success ? res.error : "Failed to update fulfillment" };
    }
    revalidatePath("/fulfillment");
    revalidatePath("/orders");
    return { success: true, data: res.data.updateOrderFulfillmentStatus };
  } catch (error) {
    return handleServerError(error, "Failed to update fulfillment");
  }
}

export async function collectOrderPaymentAction(
  orderId: string,
  payments: Array<{ paymentMethodCode: string; amount: number; reference?: string }>
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ collectOrderPayment: { id: string } }>(
      `mutation CollectOrderPayment($orderId: String!, $payments: [JSON!]!, $performedBy: JSON!) {
        collectOrderPayment(orderId: $orderId, payments: $payments, performedBy: $performedBy)
      }`,
      { orderId, payments, performedBy },
      { silent: true }
    );
    if (!res.success || !res.data?.collectOrderPayment) {
      return { success: false, error: !res.success ? res.error : "Failed to collect payment" };
    }
    revalidatePath("/fulfillment");
    revalidatePath("/orders");
    return { success: true, data: res.data.collectOrderPayment };
  } catch (error) {
    return handleServerError(error, "Failed to collect payment");
  }
}
