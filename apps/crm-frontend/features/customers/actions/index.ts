"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import { resolveAuditActor } from "@/features/products/actions/bulk-import-actions";
import type { CustomerDetailsPayload, CustomerDirectoryItem } from "../types";

export async function fetchCustomersDirectoryAction(
  search?: string,
  tier?: string
): Promise<ServerActionResult<CustomerDirectoryItem[]>> {
  try {
    const res = await apiClient.graphql<{ customersDirectory: CustomerDirectoryItem[] }>(
      `query CustomersDirectory($search: String, $tier: String) { customersDirectory(search: $search, tier: $tier) }`,
      { search: search || undefined, tier: tier && tier !== "ALL" ? tier : undefined },
      { silent: true }
    );
    if (!res.success || !res.data?.customersDirectory) {
      return { success: false, error: !res.success ? res.error : "Failed to load customers" };
    }
    return { success: true, data: res.data.customersDirectory };
  } catch (error) {
    return handleServerError(error, "Failed to load customers");
  }
}

export async function fetchCustomerDetailsAction(id: string): Promise<ServerActionResult<CustomerDetailsPayload>> {
  try {
    const res = await apiClient.graphql<{ customerDetails: CustomerDetailsPayload }>(
      `query CustomerDetails($id: String!) { customerDetails(id: $id) }`,
      { id },
      { silent: true }
    );
    if (!res.success || !res.data?.customerDetails) {
      return { success: false, error: !res.success ? res.error : "Failed to load customer details" };
    }
    return { success: true, data: res.data.customerDetails };
  } catch (error) {
    return handleServerError(error, "Failed to load customer details");
  }
}

export async function saveCustomerProfileAction(input: {
  id?: string;
  name: string;
  imageUrl?: string;
  phone?: string;
  secondaryPhones?: string[];
  whatsappNumber?: string;
  cnic?: string;
  email?: string;
  secondaryEmails?: string[];
  address?: string;
  shippingAddress?: string;
  taxNumber?: string;
  customerType?: string;
  paymentTerms?: string;
  tier?: string;
  allowCredit?: boolean;
  creditLimit?: string;
  notes?: string;
}): Promise<ServerActionResult<CustomerDirectoryItem>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ saveCustomerProfile: CustomerDirectoryItem }>(
      `mutation SaveCustomerProfile($input: JSON!) { saveCustomerProfile(input: $input) }`,
      { input: { ...input, performedBy, source: "MANUAL" } },
      { silent: true }
    );
    if (!res.success || !res.data?.saveCustomerProfile) {
      return { success: false, error: !res.success ? res.error : "Failed to save customer" };
    }
    revalidatePath("/customers");
    if (input.id) revalidatePath(`/customers/${input.id}`);
    revalidatePath("/pos");
    return { success: true, data: res.data.saveCustomerProfile };
  } catch (error) {
    return handleServerError(error, "Failed to save customer");
  }
}

export async function softDeleteCustomerAction(id: string): Promise<ServerActionResult<CustomerDirectoryItem>> {
  try {
    const res = await apiClient.graphql<{ softDeleteCustomer: CustomerDirectoryItem }>(
      `mutation SoftDeleteCustomer($id: String!) { softDeleteCustomer(id: $id) }`,
      { id },
      { silent: true }
    );
    if (!res.success || !res.data?.softDeleteCustomer) {
      return { success: false, error: !res.success ? res.error : "Failed to disable customer" };
    }
    revalidatePath("/customers");
    revalidatePath("/pos");
    return { success: true, data: res.data.softDeleteCustomer };
  } catch (error) {
    return handleServerError(error, "Failed to disable customer");
  }
}

export async function addCustomerPendingBillAction(input: {
  customerId: string;
  amount: number;
  referenceNumber?: string;
  notes?: string;
}): Promise<ServerActionResult<{ currentBalance: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ addCustomerPendingBill: { currentBalance: string } }>(
      `mutation AddCustomerPendingBill($input: JSON!) { addCustomerPendingBill(input: $input) }`,
      { input: { ...input, performedBy } },
      { silent: true }
    );
    if (!res.success || !res.data?.addCustomerPendingBill) {
      return { success: false, error: !res.success ? res.error : "Failed to add pending bill" };
    }
    revalidatePath("/customers");
    revalidatePath(`/customers/${input.customerId}`);
    revalidatePath("/pos");
    return { success: true, data: res.data.addCustomerPendingBill };
  } catch (error) {
    return handleServerError(error, "Failed to add pending bill");
  }
}

export async function recordCustomerPaymentAction(input: {
  customerId: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  orderId?: string;
  notes?: string;
}): Promise<ServerActionResult<{ currentBalance: string }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ recordCustomerPayment: { currentBalance: string } }>(
      `mutation RecordCustomerPayment($input: JSON!) { recordCustomerPayment(input: $input) }`,
      { input: { ...input, performedBy } },
      { silent: true }
    );
    if (!res.success || !res.data?.recordCustomerPayment) {
      return { success: false, error: !res.success ? res.error : "Failed to record payment" };
    }
    revalidatePath("/customers");
    revalidatePath(`/customers/${input.customerId}`);
    revalidatePath("/orders");
    revalidatePath("/pos");
    return { success: true, data: res.data.recordCustomerPayment };
  } catch (error) {
    return handleServerError(error, "Failed to record payment");
  }
}
