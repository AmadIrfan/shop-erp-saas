"use server";

import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import type {
  ProductItem,
  CategoryItem,
  UnitOfMeasureItem,
  ProductActivityItem,
  AuditReasonItem,
} from "../types";

export async function fetchProductsMetadataAction(): Promise<
  ServerActionResult<{
    units: UnitOfMeasureItem[];
    categories: CategoryItem[];
    stockLocations: Array<{ id: string; name: string; code: string; type: string; isDefault: boolean }>;
    auditReasons: AuditReasonItem[];
  }>
> {
  try {
    const res = await apiClient.graphql<{
      catalogMetadata: {
        units: UnitOfMeasureItem[];
        categories: CategoryItem[];
        auditReasons?: AuditReasonItem[];
      };
      stockLocations: Array<{ id: string; name: string; code: string; type: string; isDefault: boolean }>;
    }>(
      `query ProductsMetadata {
        catalogMetadata
        stockLocations { id name code locationType isActive }
      }`,
      undefined,
      { silent: true }
    );

    const meta = res.success ? res.data?.catalogMetadata : undefined;
    const locations = res.success ? res.data?.stockLocations : undefined;

    return {
      success: true,
      data: {
        units: meta?.units ?? [],
        categories: meta?.categories ?? [],
        auditReasons: meta?.auditReasons ?? [],
        stockLocations: locations ?? [],
      },
    };
  } catch (error) {
    return handleServerError(error, "Failed to load product metadata");
  }
}

export async function fetchProductsAction(params?: {
  query?: string;
  categoryId?: string;
}): Promise<ServerActionResult<ProductItem[]>> {
  try {
    const res = await apiClient.graphql<{ products: ProductItem[] }>(
      `query Products($query: String, $categoryId: String) {
        products(query: $query, categoryId: $categoryId)
      }`,
      {
        query: params?.query,
        categoryId: params?.categoryId && params.categoryId !== "ALL" ? params.categoryId : undefined,
      },
      { silent: true }
    );

    return {
      success: true,
      data: res.success && res.data?.products ? res.data.products : [],
    };
  } catch (error) {
    return handleServerError(error, "Failed to fetch products list");
  }
}

export async function fetchProductByIdAction(
  productId: string
): Promise<ServerActionResult<ProductItem | null>> {
  try {
    const res = await apiClient.graphql<{ product: ProductItem | null }>(
      `query Product($id: String!) { product(id: $id) }`,
      { id: productId },
      { silent: true }
    );
    if (res.success && res.data?.product) {
      return { success: true, data: res.data.product };
    }
    return { success: false, error: !res.success ? res.error : "Product not found" };
  } catch (error) {
    return handleServerError(error, "Failed to fetch product details");
  }
}

export async function fetchProductActivitiesAction(
  productId: string
): Promise<ServerActionResult<ProductActivityItem[]>> {
  try {
    const res = await apiClient.graphql<{ productActivities: ProductActivityItem[] }>(
      `query ProductActivities($id: String!) { productActivities(id: $id) }`,
      { id: productId },
      { silent: true }
    );
    return { success: true, data: res.success && res.data?.productActivities ? res.data.productActivities : [] };
  } catch (error) {
    return handleServerError(error, "Failed to load product activity history");
  }
}

export async function fetchAuditReasonsAction(
  category?: string
): Promise<ServerActionResult<AuditReasonItem[]>> {
  try {
    const res = await apiClient.graphql<{ auditReasons: AuditReasonItem[] }>(
      `query AuditReasons($category: String) { auditReasons(category: $category) }`,
      { category },
      { silent: true }
    );
    return { success: true, data: res.success && res.data?.auditReasons ? res.data.auditReasons : [] };
  } catch (error) {
    return handleServerError(error, "Failed to load audit reasons");
  }
}
