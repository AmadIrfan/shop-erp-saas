"use server";

import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import type {
  CategoryItem,
  ProductFormValues,
  StockTransferFormValues,
  UnitOfMeasureItem,
  BulkImportRowPayload,
  BulkImportResponse,
} from "../types";

function mapProductDetails(v: ProductFormValues) {
  const measurements = (v.measurements || []).filter((m) => m.value?.trim() && m.unitCode?.trim());
  const findAttr = (attr: string) =>
    measurements.find((m) => m.attribute.toLowerCase() === attr.toLowerCase());

  const len = findAttr("Length");
  const wid = findAttr("Width");
  const thk = findAttr("Thickness");
  const summaryParts = measurements.map((m) => `${m.attribute}: ${m.value} ${m.unitSymbol}`);

  return {
    specs: {
      dimensionLength: len?.value || v.dimensionLength || null,
      dimensionWidth: wid?.value || v.dimensionWidth || null,
      dimensionThickness: thk?.value || v.dimensionThickness || null,
      dimensionUnit: len?.unitCode || wid?.unitCode || v.dimensionUnit || null,
      dimensionLabel: v.dimensionLabel?.trim() || (summaryParts.length > 0 ? summaryParts.join(" • ") : null),
      densityOrGrade: v.densityOrGrade || null,
      colorOrFinish: v.colorOrFinish || null,
    },
    measurements,
    stocks: v.locationStocks.map((ls) => ({ locationId: ls.locationId, quantity: Number(ls.quantity) || 0 })),
  };
}

export async function createProductAction(
  values: ProductFormValues
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const { specs, measurements, stocks } = mapProductDetails(values);
    const payload = {
      product: {
        name: values.name.trim(),
        sku: values.sku.trim().toUpperCase(),
        barcode: values.barcode?.trim() || null,
        brand: values.brand?.trim() || null,
        description: values.description?.trim() || null,
        supplierName: values.supplierName?.trim() || null,
        taxRate: values.taxRate || "0",
        categoryId: values.categoryId || null,
        subcategoryId: values.subcategoryId || null,
        primaryUnitId: values.primaryUnitId || null,
        secondaryUnitId: values.allowLooseSale ? (values.secondaryUnitId || null) : null,
        allowLooseSale: Boolean(values.allowLooseSale),
        packConversionFactor: values.allowLooseSale && values.packConversionFactor ? values.packConversionFactor : null,
        loosePrice: values.allowLooseSale && values.loosePrice ? values.loosePrice : null,
        price: values.price,
        costPrice: values.costPrice || null,
        minStockThreshold: Number(values.minStockThreshold) || 5,
        unit: "PCS",
      },
      images: values.images || [],
      categoryIds: values.categoryIds || [values.categoryId, values.subcategoryId].filter(Boolean) as string[],
      primaryCategoryId: values.primaryCategoryId || values.categoryId || null,
      specifications: specs,
      measurements,
      locationStocks: stocks,
      performedBy: { name: "Shop Manager" },
    };

    const res = await apiClient.graphql<{ createProduct: { id: string } }>(
      `mutation CreateProduct($input: JSON!) { createProduct(input: $input) }`,
      { input: payload },
      { silent: true }
    );
    if (!res.success || !res.data?.createProduct) {
      return { success: false, error: !res.success ? res.error : "Failed to create product" };
    }
    return { success: true, data: res.data.createProduct };
  } catch (error) {
    return handleServerError(error, "Failed to create product");
  }
}

export async function updateProductAction(
  productId: string,
  values: ProductFormValues
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const { specs, measurements, stocks } = mapProductDetails(values);
    const payload = {
      data: {
        name: values.name.trim(),
        sku: values.sku.trim().toUpperCase(),
        barcode: values.barcode?.trim() || null,
        brand: values.brand?.trim() || null,
        description: values.description?.trim() || null,
        supplierName: values.supplierName?.trim() || null,
        taxRate: values.taxRate || "0",
        categoryId: values.categoryId || null,
        subcategoryId: values.subcategoryId || null,
        primaryUnitId: values.primaryUnitId || null,
        secondaryUnitId: values.allowLooseSale ? (values.secondaryUnitId || null) : null,
        allowLooseSale: Boolean(values.allowLooseSale),
        packConversionFactor: values.allowLooseSale && values.packConversionFactor ? values.packConversionFactor : null,
        loosePrice: values.allowLooseSale && values.loosePrice ? values.loosePrice : null,
        price: values.price,
        costPrice: values.costPrice || null,
        minStockThreshold: Number(values.minStockThreshold) || 5,
      },
      images: values.images || [],
      specifications: specs,
      measurements,
      locationStocks: stocks,
      categoryIds: values.categoryIds || [values.categoryId, values.subcategoryId].filter(Boolean) as string[],
      primaryCategoryId: values.primaryCategoryId || values.categoryId || null,
      reason: values.updateReason || "Product updated",
      performedBy: { name: "Shop Manager" },
    };

    const res = await apiClient.graphql<{ updateProduct: { id: string } }>(
      `mutation UpdateProduct($id: String!, $input: JSON!) { updateProduct(id: $id, input: $input) }`,
      { id: productId, input: payload },
      { silent: true }
    );
    if (!res.success || !res.data?.updateProduct) {
      return { success: false, error: !res.success ? res.error : "Failed to update product" };
    }
    return { success: true, data: res.data.updateProduct };
  } catch (error) {
    return handleServerError(error, "Failed to update product");
  }
}

export async function transferStockAction(
  values: StockTransferFormValues
): Promise<ServerActionResult<{ success: boolean }>> {
  try {
    const payload = {
      productId: values.productId,
      fromLocationId: values.fromLocationId,
      toLocationId: values.toLocationId,
      quantity: Number(values.quantity),
      reason: values.reason,
      performedBy: { name: "Shop Manager" },
    };

    const res = await apiClient.graphql<{ transferStock: { success: boolean; error?: string } }>(
      `mutation TransferStock($input: TransferStockInput!) { transferStock(input: $input) { success error } }`,
      { input: payload },
      { silent: true }
    );

    if (!res.success || !res.data?.transferStock?.success) {
      return {
        success: false,
        error: !res.success ? res.error : res.data?.transferStock?.error || "Failed to transfer product stock",
      };
    }
    return { success: true, data: { success: true } };
  } catch (error) {
    return handleServerError(error, "Failed to transfer product stock");
  }
}

export async function saveCategoryAction(
  data: Partial<CategoryItem>
): Promise<ServerActionResult<CategoryItem>> {
  try {
    const res = await apiClient.graphql<{ saveCategory: CategoryItem }>(
      `mutation SaveCategory($input: JSON!) { saveCategory(input: $input) }`,
      { input: data },
      { silent: true }
    );
    if (!res.success || !res.data?.saveCategory) {
      return { success: false, error: !res.success ? res.error : "Failed to save category" };
    }
    return { success: true, data: res.data.saveCategory };
  } catch (error) {
    return handleServerError(error, "Failed to save category");
  }
}

export async function createUnitAction(input: {
  name: string;
  code: string;
  symbol: string;
  category: string;
  allowDecimal?: boolean;
}): Promise<ServerActionResult<UnitOfMeasureItem>> {
  try {
    const res = await apiClient.graphql<{ createUnit: UnitOfMeasureItem }>(
      `mutation CreateUnit($input: JSON!) { createUnit(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.createUnit) {
      return { success: false, error: !res.success ? res.error : "Failed to create unit" };
    }
    return { success: true, data: res.data.createUnit };
  } catch (error) {
    return handleServerError(error, "Failed to create unit");
  }
}

export async function bulkImportProductsAction(input: {
  rows: BulkImportRowPayload[];
  autoCreateCategories: boolean;
  duplicateMode: "skip" | "update";
}): Promise<ServerActionResult<BulkImportResponse>> {
  try {
    const res = await apiClient.graphql<{ bulkImportProducts: BulkImportResponse }>(
      `mutation BulkImportProducts($input: JSON!) { bulkImportProducts(input: $input) }`,
      { input: { ...input, performedBy: { name: "Shop Manager" } } },
      { silent: true }
    );
    if (!res.success || !res.data?.bulkImportProducts) {
      return { success: false, error: !res.success ? res.error : "Failed to import CSV products" };
    }
    return { success: true, data: res.data.bulkImportProducts };
  } catch (error) {
    return handleServerError(error, "Failed to import CSV products");
  }
}

