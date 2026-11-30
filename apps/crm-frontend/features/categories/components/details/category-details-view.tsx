"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { CategoryDetailsHeader } from "./category-details-header";
import { CategoryDetailsMetrics } from "./category-details-metrics";
import { CategorySubcategoriesTab } from "./category-subcategories-tab";
import { CategoryProductsTab } from "./category-products-tab";
import { CategoryActivitiesTab } from "./category-activities-tab";
import { CategoryDeleteDialog } from "./category-delete-dialog";
import { CategoryFormDialog } from "../category-form-dialog";
import { useCategoryDetailsHandlers } from "../../handlers/use-category-details-handlers";
import { fetchCategoryByIdAction } from "../../actions";
import type { CategoryDetailsData, CategoryItem, CategoryActivityItem } from "../../types";

export interface CategoryDetailsViewProps {
  initialCategory: CategoryDetailsData;
  initialActivities?: CategoryActivityItem[];
  allCategories?: CategoryItem[];
}

export function CategoryDetailsView({
  initialCategory,
  initialActivities = [],
  allCategories = [],
}: CategoryDetailsViewProps) {
  const router = useRouter();
  const [category, setCategory] = useState<CategoryDetailsData>(initialCategory);

  const handleRefresh = useCallback(async () => {
    const res = await fetchCategoryByIdAction(category.id);
    if (res.success && res.data) setCategory(res.data);
    router.refresh();
  }, [category.id, router]);

  const handlers = useCategoryDetailsHandlers({ category, initialActivities, onRefresh: handleRefresh });
  const { state } = handlers;
  const subcategories = category.subcategories || [];
  const products = category.products || [];

  return (
    <div className="w-full space-y-2">
      <CategoryDetailsHeader
        category={category}
        onEdit={handlers.handleOpenEdit}
        onAddSubcategory={handlers.handleOpenAddSub}
        onToggleStatus={handlers.handleToggleStatus}
        onRequestDelete={handlers.handleOpenDelete}
        isStatusToggling={state.isStatusToggling}
      />

      <CategoryDetailsMetrics
        category={category}
        subcategoriesCount={subcategories.length}
        productsCount={products.length}
      />

      {/* Standardized Edge-to-Edge Underline Navigation (Rule 15 & Rule 17) */}
      <Tabs
        value={state.activeTab}
        onValueChange={handlers.handleTabChange}
        variant="underline"
        className="w-full space-y-3"
      >
        <TabsList
          variant="underline"
          className="w-full border-b border-border bg-transparent p-0 h-auto justify-start gap-6 rounded-none"
        >
          <TabsTrigger
            value="subcategories"
            variant="underline"
            className="text-xs gap-1.5 pb-2.5 pt-1"
          >
            <GoogleIcon name="layers" className="text-sm" />
            <span>Subcategories</span>
            <Badge variant="secondary" className="text-[10px] py-0 px-1.5 font-mono ml-0.5">
              {subcategories.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger
            value="products"
            variant="underline"
            className="text-xs gap-1.5 pb-2.5 pt-1"
          >
            <GoogleIcon name="inventory_2" className="text-sm" />
            <span>Products</span>
            <Badge variant="secondary" className="text-[10px] py-0 px-1.5 font-mono ml-0.5">
              {products.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger
            value="activities"
            variant="underline"
            className="text-xs gap-1.5 pb-2.5 pt-1"
          >
            <GoogleIcon name="history" className="text-sm" />
            <span>Activity Trail</span>
            {state.activities.length > 0 && (
              <Badge variant="secondary" className="text-[10px] py-0 px-1.5 font-mono ml-0.5">
                {state.activities.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subcategories" className="mt-2">
          <CategorySubcategoriesTab
            subcategories={subcategories}
            onAddSubcategory={handlers.handleOpenAddSub}
            onEditSubcategory={handlers.handleOpenEdit}
          />
        </TabsContent>

        <TabsContent value="products" className="mt-2">
          <CategoryProductsTab products={products} />
        </TabsContent>

        <TabsContent value="activities" className="mt-2">
          <CategoryActivitiesTab
            activities={state.activities}
            allActivities={state.allActivities}
            activityScope={state.activityScope}
            onScopeChange={handlers.handleScopeChange}
            isLoading={state.isLoadingActivities}
          />
        </TabsContent>
      </Tabs>

      {/* Modals & Dialogs */}
      <CategoryFormDialog
        isOpen={state.isEditModalOpen}
        onClose={handlers.handleCloseEdit}
        editingCategory={category}
        categories={allCategories}
        onSave={handlers.handleSave}
        onImportSubcategories={handlers.handleImportSubcategories}
      />

      <CategoryFormDialog
        isOpen={state.isAddSubModalOpen}
        onClose={handlers.handleCloseAddSub}
        editingCategory={{ parentId: category.id } as CategoryItem}
        categories={allCategories}
        onSave={handlers.handleSave}
        onImportSubcategories={handlers.handleImportSubcategories}
      />

      <CategoryDeleteDialog
        isOpen={state.isDeleteDialogOpen}
        onClose={handlers.handleCloseDelete}
        categoryName={category.name}
        subcategoriesCount={subcategories.length}
        productsCount={products.length}
        isDeleting={state.isDeleting}
        onConfirm={handlers.handleConfirmDelete}
      />
    </div>
  );
}
