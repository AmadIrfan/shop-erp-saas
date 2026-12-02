"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";

export interface StoreUserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt?: string;
}

export async function fetchStoreUsersAction(): Promise<ServerActionResult<StoreUserRecord[]>> {
  try {
    const res = await apiClient.graphql<{ storeUsers: StoreUserRecord[] }>(
      `query StoreUsers { storeUsers }`,
      undefined,
      { silent: true }
    );
    if (!res.success || !res.data?.storeUsers) {
      return { success: false, error: !res.success ? res.error : "Failed to load store users" };
    }
    return { success: true, data: res.data.storeUsers };
  } catch (error) {
    return handleServerError(error, "Failed to load store users");
  }
}

export async function createStoreUserAction(input: {
  name: string;
  email: string;
  password: string;
  role: string;
  pinCode?: string;
}): Promise<ServerActionResult<StoreUserRecord>> {
  try {
    const res = await apiClient.graphql<{ createStoreUser: StoreUserRecord }>(
      `mutation CreateStoreUser($input: JSON!) { createStoreUser(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.createStoreUser) {
      return { success: false, error: !res.success ? res.error : "Failed to create user" };
    }
    revalidatePath("/settings/users");
    return { success: true, data: res.data.createStoreUser };
  } catch (error) {
    return handleServerError(error, "Failed to create user");
  }
}

export async function toggleStoreUserStatusAction(id: string, isActive: boolean): Promise<ServerActionResult<StoreUserRecord>> {
  try {
    const res = await apiClient.graphql<{ toggleStoreUserStatus: StoreUserRecord }>(
      `mutation ToggleStoreUserStatus($id: String!, $isActive: Boolean!) { toggleStoreUserStatus(id: $id, isActive: $isActive) }`,
      { id, isActive },
      { silent: true }
    );
    if (!res.success || !res.data?.toggleStoreUserStatus) {
      return { success: false, error: !res.success ? res.error : "Failed to update user status" };
    }
    revalidatePath("/settings/users");
    return { success: true, data: res.data.toggleStoreUserStatus };
  } catch (error) {
    return handleServerError(error, "Failed to update user status");
  }
}
