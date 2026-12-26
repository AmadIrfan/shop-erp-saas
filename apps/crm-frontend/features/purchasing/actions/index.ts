"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import { resolveAuditActor } from "@/features/products/actions/bulk-import-actions";
import type { PurchaseOrderRecord, SupplierDetailPayload, SupplierRecord } from "../types";

export async function fetchSuppliersAction(): Promise<ServerActionResult<SupplierRecord[]>> {
  try {
    const res = await apiClient.graphql<{ suppliers: SupplierRecord[] }>(`query Suppliers { suppliers }`, undefined, { silent: true });
    if (!res.success || !res.data?.suppliers) return { success: false, error: !res.success ? res.error : "Failed to load suppliers" };
    return { success: true, data: res.data.suppliers };
  } catch (error) {
    return handleServerError(error, "Failed to load suppliers");
  }
}

export async function fetchSupplierDetailAction(supplierId: string): Promise<ServerActionResult<SupplierDetailPayload>> {
  try {
    const res = await apiClient.graphql<{ supplierDetail: SupplierDetailPayload | null }>(
      `query SupplierDetail($supplierId: String!) { supplierDetail(supplierId: $supplierId) }`,
      { supplierId },
      { silent: true }
    );
    if (!res.success || !res.data?.supplierDetail) return { success: false, error: !res.success ? res.error : "Supplier not found" };
    return { success: true, data: res.data.supplierDetail };
  } catch (error) {
    return handleServerError(error, "Failed to load supplier detail");
  }
}

export async function saveSupplierAction(input: {
  id?: string; name: string; company?: string; phone?: string; email?: string; taxNumber?: string; address?: string; notes?: string;
}): Promise<ServerActionResult<SupplierRecord>> {
  try {
    const res = await apiClient.graphql<{ saveSupplier: SupplierRecord }>(
      `mutation SaveSupplier($input: JSON!) { saveSupplier(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.saveSupplier) return { success: false, error: !res.success ? res.error : "Failed to save supplier" };
    revalidatePath("/suppliers");
    revalidatePath("/purchases");
    return { success: true, data: res.data.saveSupplier };
  } catch (error) {
    return handleServerError(error, "Failed to save supplier");
  }
}

export async function disableSupplierAction(supplierId: string): Promise<ServerActionResult<{ id: string }>> {
  try {
    const res = await apiClient.graphql<{ disableSupplier: { id: string } }>(
      `mutation DisableSupplier($supplierId: String!) { disableSupplier(supplierId: $supplierId) }`,
      { supplierId },
      { silent: true }
    );
    if (!res.success || !res.data?.disableSupplier) return { success: false, error: !res.success ? res.error : "Failed to disable supplier" };
    revalidatePath("/suppliers");
    return { success: true, data: res.data.disableSupplier };
  } catch (error) {
    return handleServerError(error, "Failed to disable supplier");
  }
}

export async function fetchPurchaseOrdersAction(): Promise<ServerActionResult<PurchaseOrderRecord[]>> {
  try {
    const res = await apiClient.graphql<{ purchaseOrders: PurchaseOrderRecord[] }>(`query PurchaseOrders { purchaseOrders }`, undefined, { silent: true });
    if (!res.success || !res.data?.purchaseOrders) return { success: false, error: !res.success ? res.error : "Failed to load purchase orders" };
    return { success: true, data: res.data.purchaseOrders };
  } catch (error) {
    return handleServerError(error, "Failed to load purchase orders");
  }
}

export async function createPurchaseOrderAction(input: {
  supplierId: string;
  storeLocationId: string;
  notes?: string;
  items: Array<{ productId: string; productName: string; orderedQty: number; unitCost: number }>;
}): Promise<ServerActionResult<{ id: string; poNumber: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ createPurchaseOrder: { id: string; poNumber: string } }>(
      `mutation CreatePurchaseOrder($input: JSON!) { createPurchaseOrder(input: $input) }`,
      { input: { ...input, performedBy } },
      { silent: true }
    );
    if (!res.success || !res.data?.createPurchaseOrder) return { success: false, error: !res.success ? res.error : "Failed to create PO" };
    revalidatePath("/purchases");
    return { success: true, data: res.data.createPurchaseOrder };
  } catch (error) {
    return handleServerError(error, "Failed to create PO");
  }
}

export async function cancelPurchaseOrderAction(poId: string): Promise<ServerActionResult<{ id: string }>> {
  try {
    const res = await apiClient.graphql<{ cancelPurchaseOrder: { id: string } }>(
      `mutation CancelPurchaseOrder($poId: String!) { cancelPurchaseOrder(poId: $poId) }`,
      { poId },
      { silent: true }
    );
    if (!res.success || !res.data?.cancelPurchaseOrder) return { success: false, error: !res.success ? res.error : "Failed to cancel PO" };
    revalidatePath("/purchases");
    return { success: true, data: res.data.cancelPurchaseOrder };
  } catch (error) {
    return handleServerError(error, "Failed to cancel PO");
  }
}

export async function receivePurchaseOrderAction(
  poId: string,
  items: Array<{ poItemId: string; receiveQty: number }>,
  updateCostPrice = true
): Promise<ServerActionResult<{ id: string; status: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ receivePurchaseOrder: { id: string; status: string } }>(
      `mutation ReceivePurchaseOrder($poId: String!, $items: [JSON!]!, $performedBy: JSON!, $updateCostPrice: Boolean) {
        receivePurchaseOrder(poId: $poId, items: $items, performedBy: $performedBy, updateCostPrice: $updateCostPrice)
      }`,
      { poId, items, performedBy, updateCostPrice },
      { silent: true }
    );
    if (!res.success || !res.data?.receivePurchaseOrder) return { success: false, error: !res.success ? res.error : "Failed to receive shipment" };
    revalidatePath("/purchases");
    revalidatePath("/suppliers");
    revalidatePath("/products");
    return { success: true, data: res.data.receivePurchaseOrder };
  } catch (error) {
    return handleServerError(error, "Failed to receive shipment");
  }
}

export async function recordSupplierPaymentAction(
  supplierId: string,
  amount: number,
  paymentMethod: string,
  notes?: string,
  purchaseOrderId?: string
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const res = await apiClient.graphql<{ recordSupplierPayment: { id: string } }>(
      `mutation RecordSupplierPayment($supplierId: String!, $amount: Float!, $paymentMethod: String!, $notes: String, $purchaseOrderId: String) {
        recordSupplierPayment(supplierId: $supplierId, amount: $amount, paymentMethod: $paymentMethod, notes: $notes, purchaseOrderId: $purchaseOrderId)
      }`,
      { supplierId, amount, paymentMethod, notes, purchaseOrderId },
      { silent: true }
    );
    if (!res.success || !res.data?.recordSupplierPayment) return { success: false, error: !res.success ? res.error : "Failed to record payment" };
    revalidatePath("/suppliers");
    revalidatePath("/purchases");
    return { success: true, data: res.data.recordSupplierPayment };
  } catch (error) {
    return handleServerError(error, "Failed to record payment");
  }
}
