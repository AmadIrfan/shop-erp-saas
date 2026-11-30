"use client";

import { useState, useCallback } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import {
  saveCategoryItemAction,
  toggleCategoryStatusAction,
  restoreCategoryAction,
  reorderCategoriesAction,
  importSubcategoriesAction,
} from "../actions";
import { INITIAL_CATEGORIES_STATE } from "../constants";
import type { CategoriesComponentState, CategoryItem, CategoryFormValues } from "../types";

export interface UseCategoriesHandlersProps {
  categories: CategoryItem[];
  onRefresh: () => Promise<void>;
}

export function useCategoriesHandlers({ categories, onRefresh }: UseCategoriesHandlersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [state, setState] = useState<CategoriesComponentState>(INITIAL_CATEGORIES_STATE);

  // Derive modal & view state directly from URL query parameters (Zero-effect React 19 pattern)
  const action = searchParams.get("action");
  const editId = searchParams.get("edit");
  const parentId = searchParams.get("parentId");
  const viewMode = (searchParams.get("view") === "activities" ? "activities" : "table") as "table" | "activities";

  const handleViewModeChange = useCallback(
    (mode: "table" | "activities") => {
      const p = new URLSearchParams(searchParams.toString());
      p.set("view", mode);
      router.replace(`${pathname}?${p.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const isModalOpen = action === "new" || Boolean(editId);
  const editingCategory = action === "new"
    ? (parentId ? ({ parentId } as CategoryItem) : null)
    : editId ? (categories.find((c) => c.id === editId) || ({ id: editId } as CategoryItem)) : null;

  const handleSearchChange = useCallback((query: string) => setState((p) => ({ ...p, searchQuery: query })), []);
  const handleStatusChange = useCallback((status: string) => setState((p) => ({ ...p, statusFilter: status as CategoriesComponentState["statusFilter"] })), []);
  const handleScopeChange = useCallback((scope: string) => setState((p) => ({ ...p, scopeFilter: scope as CategoriesComponentState["scopeFilter"] })), []);
  const handleDateChange = useCallback((date: string) => setState((p) => ({ ...p, dateFilter: date as CategoriesComponentState["dateFilter"] })), []);

  const handleResetFilters = useCallback(() => setState((p) => ({ ...p, searchQuery: "", statusFilter: "ALL", scopeFilter: "ALL", dateFilter: "ALL", sortField: "order", sortDirection: "asc" })), []);

  const handleSortToggle = useCallback((field: string) => setState((p) => ({ ...p, sortField: field as CategoriesComponentState["sortField"], sortDirection: p.sortField === field && p.sortDirection === "asc" ? "desc" : "asc" })), []);

  const handleOpenAdd = useCallback((defaultParentId?: string) => router.push(defaultParentId ? `${pathname}?action=new&parentId=${defaultParentId}` : `${pathname}?action=new`), [router, pathname]);
  const handleOpenEdit = useCallback((cat: CategoryItem) => router.push(`${pathname}?edit=${cat.id}`), [router, pathname]);
  const handleCloseModal = useCallback(() => router.push(pathname), [router, pathname]);

  const handleSave = useCallback(
    async (values: CategoryFormValues): Promise<boolean> => {
      setState((prev) => ({ ...prev, isSubmitting: true }));
      const payload: Partial<CategoryItem> = {
        name: values.name.trim(),
        slug: values.slug.trim().toLowerCase(),
        icon: values.icon.trim() || "category",
        description: values.description?.trim() || null,
        parentId: values.parentId || null,
        colorBadge: values.colorBadge || "#4f46e5",
        searchKeywords: values.searchKeywords || [],
        defaultTaxRate: values.defaultTaxRate || "0",
        defaultMarkupPercent: values.defaultMarkupPercent || "20",
        hsCode: values.hsCode?.trim() || null,
        attributeSchema: values.attributeSchema || [],
      };
      if (values.id) payload.id = values.id;

      const res = await apiClient.execute(() => saveCategoryItemAction(payload), {
        loadingMessage: values.id ? "Updating category..." : "Creating category...",
        successMessage: values.id ? "Category updated successfully" : "Category created successfully",
        toastId: "save-category-toast",
      });

      setState((prev) => ({ ...prev, isSubmitting: false }));
      if (res.success) {
        handleCloseModal();
        await onRefresh();
        return true;
      }
      return false;
    },
    [handleCloseModal, onRefresh]
  );

  const handleImportSubcategories = useCallback(
    async (targetParentId: string, items: unknown[]): Promise<boolean> => {
      const res = await apiClient.execute(() => importSubcategoriesAction(targetParentId, items), {
        loadingMessage: "Importing standard industry hierarchy...",
        successMessage: `Imported ${items.length} subcategories successfully`,
        toastId: "import-subcategories-toast",
      });
      if (res.success) {
        await onRefresh();
        return true;
      }
      return false;
    },
    [onRefresh]
  );

  const handleToggleStatus = useCallback(
    async (category: CategoryItem) => {
      const nextActive = category.isActive === false;
      await apiClient.execute(() => toggleCategoryStatusAction(category.id, nextActive), {
        loadingMessage: nextActive ? "Reactivating category..." : "Disabling category...",
        successMessage: nextActive ? `Category "${category.name}" reactivated` : `Category "${category.name}" disabled`,
        toastId: `toggle-status-${category.id}`,
      });
      await onRefresh();
    },
    [onRefresh]
  );

  const handleRestore = useCallback(
    async (category: CategoryItem) => {
      await apiClient.execute(() => restoreCategoryAction(category.id), {
        loadingMessage: "Restoring category from Trash...",
        successMessage: `Category "${category.name}" restored from Trash`,
        toastId: `restore-${category.id}`,
      });
      await onRefresh();
    },
    [onRefresh]
  );

  const handleReorder = useCallback(
    async (reordered: CategoryItem[]) => {
      setState((prev) => ({ ...prev, isReordering: true }));
      const items = reordered.map((cat, index) => ({ id: cat.id, displayOrder: index + 1 }));
      await apiClient.execute(() => reorderCategoriesAction(items), {
        loadingMessage: "Saving new order...",
        successMessage: "Category layout order updated",
        toastId: "reorder-categories-toast",
      });
      setState((prev) => ({ ...prev, isReordering: false }));
      await onRefresh();
    },
    [onRefresh]
  );

  return {
    state: {
      ...state,
      viewMode,
      isModalOpen,
      editingCategory,
    },
    handleViewModeChange,
    handleSearchChange,
    handleStatusChange,
    handleScopeChange,
    handleDateChange,
    handleResetFilters,
    handleSortToggle,
    handleOpenAdd,
    handleOpenEdit,
    handleCloseModal,
    handleSave,
    handleImportSubcategories,
    handleToggleStatus,
    handleRestore,
    handleReorder,
  };
}
