"use client";

import { useState, useCallback } from "react";
import { apiClient } from "@/lib/api-client";
import {
  createProductAction,
  updateProductAction,
  transferStockAction,
  saveCategoryAction,
  fetchProductActivitiesAction,
} from "../actions";
import { INITIAL_PRODUCTS_STATE } from "../constants";
import type {
  ProductsComponentState,
  ProductItem,
  ProductFormValues,
  StockTransferFormValues,
  CategoryFormValues,
} from "../types";

export interface UseProductsHandlersProps {
  onRefreshData: () => Promise<void>;
}

export function useProductsHandlers({ onRefreshData }: UseProductsHandlersProps) {
  const [state, setState] = useState<ProductsComponentState>(INITIAL_PRODUCTS_STATE);

  const handleSearchChange = useCallback((query: string) => {
    setState((prev) => ({ ...prev, searchQuery: query }));
  }, []);

  const handleCategoryChange = useCallback((catId: string) => {
    setState((prev) => ({ ...prev, selectedCategoryId: catId }));
  }, []);

  const handleLocationChange = useCallback((locId: string) => {
    setState((prev) => ({ ...prev, selectedLocationId: locId }));
  }, []);

  const handleOpenAddProduct = useCallback(() => {
    setState((p) => ({ ...p, isProductModalOpen: true, editingProduct: null }));
  }, []);

  const handleOpenEditProduct = useCallback((product: ProductItem) => {
    setState((p) => ({ ...p, isProductModalOpen: true, editingProduct: product }));
  }, []);

  const handleCloseProductModal = useCallback(() => {
    setState((p) => ({ ...p, isProductModalOpen: false, editingProduct: null }));
  }, []);

  const handleOpenBulkImport = useCallback(() => {
    setState((p) => ({ ...p, isBulkImportModalOpen: true }));
  }, []);

  const handleCloseBulkImport = useCallback(() => {
    setState((p) => ({ ...p, isBulkImportModalOpen: false }));
  }, []);

  const handleOpenCategories = useCallback(() => {
    setState((p) => ({ ...p, isCategoryModalOpen: true }));
  }, []);

  const handleCloseCategories = useCallback(() => {
    setState((p) => ({ ...p, isCategoryModalOpen: false }));
  }, []);

  const handleOpenQr = useCallback((product: ProductItem) => {
    setState((p) => ({ ...p, isQrModalOpen: true, qrProduct: product }));
  }, []);

  const handleCloseQr = useCallback(() => {
    setState((p) => ({ ...p, isQrModalOpen: false, qrProduct: null }));
  }, []);

  const handleOpenTransfer = useCallback((product: ProductItem) => {
    setState((p) => ({ ...p, isTransferModalOpen: true, transferProduct: product }));
  }, []);

  const handleCloseTransfer = useCallback(() => {
    setState((p) => ({ ...p, isTransferModalOpen: false, transferProduct: null }));
  }, []);

  const handleOpenActivity = useCallback(async (product: ProductItem) => {
    setState((p) => ({ ...p, isActivityModalOpen: true, activityProduct: product, isLoadingActivities: true, activities: [] }));
    const res = await apiClient.execute(() => fetchProductActivitiesAction(product.id), { silent: true });
    setState((p) => ({ ...p, activities: res.success && res.data ? res.data : [], isLoadingActivities: false }));
  }, []);

  const handleCloseActivity = useCallback(() => {
    setState((p) => ({ ...p, isActivityModalOpen: false, activityProduct: null, activities: [] }));
  }, []);

  const handleSaveProduct = useCallback(
    async (values: ProductFormValues): Promise<boolean> => {
      const isEdit = Boolean(values.id);
      const action = isEdit ? () => updateProductAction(values.id!, values) : () => createProductAction(values);
      const res = await apiClient.execute(action, {
        loadingMessage: isEdit ? "Updating product..." : "Registering product...",
        successMessage: isEdit ? "Product and price audit updated" : "Product added successfully",
      });
      if (res.success) {
        await onRefreshData();
        return true;
      }
      return false;
    },
    [onRefreshData]
  );

  const handleTransferStock = useCallback(
    async (values: StockTransferFormValues): Promise<boolean> => {
      const res = await apiClient.execute(
        () => transferStockAction(values),
        {
          loadingMessage: "Executing stock transfer across godowns...",
          successMessage: "Stock successfully transferred and logged",
        }
      );
      if (res.success) {
        await onRefreshData();
        return true;
      }
      return false;
    },
    [onRefreshData]
  );

  const handleSaveCategory = useCallback(
    async (values: CategoryFormValues): Promise<boolean> => {
      const res = await apiClient.execute(
        () =>
          saveCategoryAction({
            name: values.name.trim(),
            slug: values.slug.trim().toLowerCase(),
            icon: values.icon.trim() || "category",
            description: values.description?.trim() || null,
            parentId: values.parentId || null,
          }),
        {
          loadingMessage: "Saving category...",
          successMessage: "Category saved successfully",
        }
      );
      if (res.success) {
        await onRefreshData();
        return true;
      }
      return false;
    },
    [onRefreshData]
  );

  return {
    state,
    handleSearchChange,
    handleCategoryChange,
    handleLocationChange,
    handleOpenAddProduct,
    handleOpenEditProduct,
    handleCloseProductModal,
    handleOpenBulkImport,
    handleCloseBulkImport,
    handleOpenCategories,
    handleCloseCategories,
    handleOpenQr,
    handleCloseQr,
    handleOpenTransfer,
    handleCloseTransfer,
    handleOpenActivity,
    handleCloseActivity,
    handleSaveProduct,
    handleTransferStock,
    handleSaveCategory,
  };
}

