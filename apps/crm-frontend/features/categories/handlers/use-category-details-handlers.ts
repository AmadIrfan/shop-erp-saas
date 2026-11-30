"use client";

import { useState, useCallback } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import {
  saveCategoryItemAction,
  toggleCategoryStatusAction,
  softDeleteCategoryAction,
  restoreCategoryAction,
  fetchCategoryActivitiesAction,
  fetchAllCategoryActivitiesAction,
  importSubcategoriesAction,
} from "../actions";
import { INITIAL_CATEGORY_DETAILS_STATE } from "../constants";
import type {
  CategoryDetailsState,
  CategoryDetailsData,
  CategoryActivityItem,
  CategoryFormValues,
} from "../types";

export interface UseCategoryDetailsHandlersProps {
  category: CategoryDetailsData;
  initialActivities?: CategoryActivityItem[];
  onRefresh: () => Promise<void>;
}

export function useCategoryDetailsHandlers({
  category,
  initialActivities = [],
  onRefresh,
}: UseCategoryDetailsHandlersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const activeTab = (searchParams.get("tab") as CategoryDetailsState["activeTab"]) || "subcategories";

  const [state, setState] = useState<CategoryDetailsState>({
    ...INITIAL_CATEGORY_DETAILS_STATE,
    activities: initialActivities,
  });

  const handleTabChange = useCallback((tab: string) => {
    const p = new URLSearchParams(searchParams.toString());
    p.set("tab", tab);
    router.replace(`${pathname}?${p.toString()}`, { scroll: false });
    if (tab === "activities" && state.activities.length === 0) {
      void (async () => {
        setState((prev) => ({ ...prev, isLoadingActivities: true }));
        const res = await fetchCategoryActivitiesAction(category.id);
        setState((prev) => ({ ...prev, activities: res.success && res.data ? res.data : [], isLoadingActivities: false }));
      })();
    }
  }, [router, pathname, searchParams, category.id, state.activities.length]);

  const handleScopeChange = useCallback(async (scope: "category" | "all") => {
    setState((p) => ({ ...p, activityScope: scope }));
    if (scope === "all" && state.allActivities.length === 0) {
      setState((p) => ({ ...p, isLoadingActivities: true }));
      const res = await fetchAllCategoryActivitiesAction(60);
      setState((p) => ({ ...p, allActivities: res.success && res.data ? res.data : [], isLoadingActivities: false }));
    }
  }, [state.allActivities.length]);

  const handleOpenEdit = useCallback(() => setState((p) => ({ ...p, isEditModalOpen: true })), []);
  const handleCloseEdit = useCallback(() => setState((p) => ({ ...p, isEditModalOpen: false })), []);
  const handleOpenAddSub = useCallback(() => setState((p) => ({ ...p, isAddSubModalOpen: true })), []);
  const handleCloseAddSub = useCallback(() => setState((p) => ({ ...p, isAddSubModalOpen: false })), []);
  const handleOpenDelete = useCallback(() => setState((p) => ({ ...p, isDeleteDialogOpen: true })), []);
  const handleCloseDelete = useCallback(() => setState((p) => ({ ...p, isDeleteDialogOpen: false })), []);

  const handleRestore = useCallback(async () => {
    await apiClient.execute(() => restoreCategoryAction(category.id), {
      loadingMessage: "Restoring category...", successMessage: `Category "${category.name}" restored from Trash`, toastId: `restore-cat-${category.id}`,
    });
    await onRefresh();
  }, [category.id, category.name, onRefresh]);

  const handleConfirmDelete = useCallback(async () => {
    setState((p) => ({ ...p, isDeleting: true }));
    const res = await apiClient.execute(() => softDeleteCategoryAction(category.id), {
      loadingMessage: "Moving category to Trash...",
      successMessage: `Category "${category.name}" moved to Trash`,
      toastId: `delete-category-${category.id}`,
    });
    setState((p) => ({ ...p, isDeleting: false, isDeleteDialogOpen: false }));
    if (res.success) {
      toast.success(`"${category.name}" moved to Trash`, {
        action: { label: "Undo", onClick: () => handleRestore() },
        duration: 8000,
      });
      router.push(ROUTES.CATEGORIES);
    }
  }, [category.id, category.name, handleRestore, router]);

  const handleToggleStatus = useCallback(async () => {
    setState((p) => ({ ...p, isStatusToggling: true }));
    const nextActive = category.isActive === false;
    await apiClient.execute(() => toggleCategoryStatusAction(category.id, nextActive), {
      loadingMessage: nextActive ? "Reactivating category..." : "Disabling category...",
      successMessage: nextActive ? "Category reactivated successfully" : "Category disabled",
      toastId: `toggle-cat-${category.id}`,
    });
    setState((p) => ({ ...p, isStatusToggling: false }));
    await onRefresh();
  }, [category.id, category.isActive, onRefresh]);

  const handleSave = useCallback(
    async (values: CategoryFormValues): Promise<boolean> => {
      const payload: Partial<CategoryDetailsData> = {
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
        ...(values.id ? { id: values.id } : {}),
      };

      const res = await apiClient.execute(() => saveCategoryItemAction(payload), {
        loadingMessage: values.id ? "Updating category..." : "Creating subcategory...",
        successMessage: values.id ? "Category updated successfully" : "Subcategory created successfully",
        toastId: "save-cat-details-toast",
      });

      if (res.success) {
        handleCloseEdit();
        handleCloseAddSub();
        await onRefresh();
        return true;
      }
      return false;
    },
    [handleCloseEdit, handleCloseAddSub, onRefresh]
  );

  const handleImportSubcategories = useCallback(
    async (targetParentId: string, items: unknown[]): Promise<boolean> => {
      const res = await apiClient.execute(() => importSubcategoriesAction(targetParentId, items), {
        loadingMessage: "Importing standard hierarchy...",
        successMessage: `Imported ${items.length} subcategories`,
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

  return {
    state: { ...state, activeTab },
    handleTabChange,
    handleScopeChange,
    handleOpenEdit,
    handleCloseEdit,
    handleOpenAddSub,
    handleCloseAddSub,
    handleOpenDelete,
    handleCloseDelete,
    handleConfirmDelete,
    handleRestore,
    handleToggleStatus,
    handleSave,
    handleImportSubcategories,
  };
}
