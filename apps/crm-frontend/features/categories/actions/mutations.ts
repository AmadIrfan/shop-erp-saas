"use server";

import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import type { CategoryItem } from "../types";

export async function saveCategoryItemAction(
  payload: Partial<CategoryItem>
): Promise<ServerActionResult<CategoryItem>> {
  try {
    const res = await apiClient.graphql<{ saveCategory: CategoryItem }>(
      `mutation SaveCategory($input: JSON!) { saveCategory(input: $input) }`,
      { input: payload },
      { silent: true }
    );
    if (res.success && res.data?.saveCategory) {
      return { success: true, data: res.data.saveCategory };
    }
    return { success: false, error: !res.success ? res.error : "Failed to save category" };
  } catch (error) {
    return handleServerError(error, "Failed to save category");
  }
}

export async function toggleCategoryStatusAction(
  id: string,
  isActive: boolean
): Promise<ServerActionResult<CategoryItem>> {
  try {
    const res = await apiClient.graphql<{ updateCategoryStatus: CategoryItem }>(
      `mutation UpdateCategoryStatus($id: String!, $isActive: Boolean!) {
        updateCategoryStatus(id: $id, isActive: $isActive)
      }`,
      { id, isActive },
      { silent: true }
    );
    if (res.success && res.data?.updateCategoryStatus) {
      return { success: true, data: res.data.updateCategoryStatus };
    }
    return { success: false, error: !res.success ? res.error : "Failed to update category status" };
  } catch (error) {
    return handleServerError(error, "Failed to update category status");
  }
}

export async function reorderCategoriesAction(
  items: Array<{ id: string; displayOrder: number }>
): Promise<ServerActionResult<{ success: boolean }>> {
  try {
    const res = await apiClient.graphql(
      `mutation ReorderCategories($items: [JSON!]!) { reorderCategories(items: $items) }`,
      { items },
      { silent: true }
    );
    if (res.success) {
      return { success: true, data: { success: true } };
    }
    return { success: false, error: !res.success ? res.error : "Failed to reorder categories" };
  } catch (error) {
    return handleServerError(error, "Failed to reorder categories");
  }
}

export async function importSubcategoriesAction(
  parentId: string,
  subcategories: unknown[]
): Promise<ServerActionResult<CategoryItem[]>> {
  try {
    const res = await apiClient.graphql<{ importSubcategories: CategoryItem[] }>(
      `mutation ImportSubcategories($id: String!, $subcategories: [JSON!]!) {
        importSubcategories(id: $id, subcategories: $subcategories)
      }`,
      { id: parentId, subcategories },
      { silent: true }
    );
    if (res.success && res.data?.importSubcategories) {
      return { success: true, data: res.data.importSubcategories };
    }
    return { success: false, error: !res.success ? res.error : "Failed to import subcategories" };
  } catch (error) {
    return handleServerError(error, "Failed to import subcategories");
  }
}

export async function softDeleteCategoryAction(
  id: string
): Promise<ServerActionResult<CategoryItem>> {
  try {
    const res = await apiClient.graphql<{ softDeleteCategory: CategoryItem }>(
      `mutation SoftDeleteCategory($id: String!) { softDeleteCategory(id: $id) }`,
      { id },
      { silent: true }
    );
    if (res.success && res.data?.softDeleteCategory) {
      return { success: true, data: res.data.softDeleteCategory };
    }
    return { success: false, error: !res.success ? res.error : "Failed to delete category" };
  } catch (error) {
    return handleServerError(error, "Failed to delete category");
  }
}

export async function restoreCategoryAction(
  id: string
): Promise<ServerActionResult<CategoryItem>> {
  try {
    const res = await apiClient.graphql<{ restoreCategory: CategoryItem }>(
      `mutation RestoreCategory($id: String!) { restoreCategory(id: $id) }`,
      { id },
      { silent: true }
    );
    if (res.success && res.data?.restoreCategory) {
      return { success: true, data: res.data.restoreCategory };
    }
    return { success: false, error: !res.success ? res.error : "Failed to restore category" };
  } catch (error) {
    return handleServerError(error, "Failed to restore category");
  }
}
