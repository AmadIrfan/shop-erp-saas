"use server";

import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import type { CategoryItem, CategoryDetailsData, CategoryActivityItem } from "../types";

export async function fetchCategoriesAction(
  options?: { includeInactive?: boolean; includeDeleted?: boolean }
): Promise<ServerActionResult<CategoryItem[]>> {
  try {
    const res = await apiClient.graphql<{ categories: CategoryItem[] }>(
      `query Categories($includeInactive: Boolean, $includeDeleted: Boolean) {
        categories(includeInactive: $includeInactive, includeDeleted: $includeDeleted)
      }`,
      {
        includeInactive: Boolean(options?.includeInactive),
        includeDeleted: Boolean(options?.includeDeleted),
      },
      { silent: true }
    );
    if (res.success && res.data?.categories) {
      return { success: true, data: res.data.categories };
    }
    return { success: false, error: !res.success ? res.error : "Failed to load categories" };
  } catch (error) {
    return handleServerError(error, "Failed to load categories");
  }
}

export async function fetchCategoryByIdAction(
  id: string
): Promise<ServerActionResult<CategoryDetailsData>> {
  try {
    const res = await apiClient.graphql<{ category: CategoryDetailsData | null }>(
      `query Category($id: String!) { category(id: $id) }`,
      { id },
      { silent: true }
    );
    if (res.success && res.data?.category) {
      return { success: true, data: res.data.category };
    }
    return { success: false, error: !res.success ? res.error : "Category not found" };
  } catch (error) {
    return handleServerError(error, "Failed to load category details");
  }
}

export async function fetchCategoryActivitiesAction(
  id: string
): Promise<ServerActionResult<CategoryActivityItem[]>> {
  try {
    const res = await apiClient.graphql<{ categoryActivities: CategoryActivityItem[] }>(
      `query CategoryActivities($id: String!) { categoryActivities(id: $id) }`,
      { id },
      { silent: true }
    );
    if (res.success && res.data?.categoryActivities) {
      return { success: true, data: res.data.categoryActivities };
    }
    return { success: false, error: !res.success ? res.error : "Failed to load category activity log" };
  } catch (error) {
    return handleServerError(error, "Failed to load category activity log");
  }
}

export async function fetchAllCategoryActivitiesAction(
  limit = 60
): Promise<ServerActionResult<CategoryActivityItem[]>> {
  try {
    const res = await apiClient.graphql<{ allCategoryActivities: CategoryActivityItem[] }>(
      `query AllCategoryActivities($limit: Int) { allCategoryActivities(limit: $limit) }`,
      { limit },
      { silent: true }
    );
    if (res.success && res.data?.allCategoryActivities) {
      return { success: true, data: res.data.allCategoryActivities };
    }
    return { success: false, error: !res.success ? res.error : "Failed to load store activity log" };
  } catch (error) {
    return handleServerError(error, "Failed to load store activity log");
  }
}
