"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ProductDetailsTab } from "./product-details-tab";
import { ProductDetailsHeader } from "./product-details-header";
import { ProductStockTab } from "./product-stock-tab";
import { ProductActivitiesTab } from "./product-activities-tab";
import { ProductBarcodeTab } from "./product-barcode-tab";
import { ProductFormDialog } from "../product-form-dialog";
import { StockTransferDialog } from "../stock-transfer-dialog";
import {
  updateProductAction,
  transferStockAction,
  fetchProductByIdAction,
  fetchProductActivitiesAction,
} from "@/features/products/actions";
import { bulkUpdateProductStatusAction } from "@/features/products/actions/bulk-import-actions";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import type {
  ProductItem,
  ProductActivityItem,
  CategoryItem,
  UnitOfMeasureItem,
  ProductFormValues,
  StockTransferFormValues,
  AuditReasonItem,
} from "@/features/products/types";

export interface ProductDetailsViewProps {
  product: ProductItem;
  initialActivities: ProductActivityItem[];
  categories: CategoryItem[];
  units: UnitOfMeasureItem[];
  locations: Array<{ id: string; name: string; code: string; type: string }>;
  auditReasons?: AuditReasonItem[];
}

interface DetailsViewState {
  currentProduct: ProductItem;
  activities: ProductActivityItem[];
  isEditModalOpen: boolean;
  isTransferModalOpen: boolean;
}

export function ProductDetailsView({
  product,
  initialActivities,
  categories,
  units,
  locations,
  auditReasons = [],
}: ProductDetailsViewProps) {
  const router = useRouter();
  const [state, setState] = useState<DetailsViewState>({
    currentProduct: product,
    activities: initialActivities,
    isEditModalOpen: false,
    isTransferModalOpen: false,
  });

  const refreshDetails = async () => {
    const [prodRes, actRes] = await Promise.all([
      fetchProductByIdAction(state.currentProduct.id),
      fetchProductActivitiesAction(state.currentProduct.id),
    ]);
    setState((prev) => ({
      ...prev,
      currentProduct: prodRes.success && prodRes.data ? prodRes.data : prev.currentProduct,
      activities: actRes.success && actRes.data ? actRes.data : prev.activities,
    }));
  };

  const handleSaveProduct = async (values: ProductFormValues): Promise<boolean> => {
    if (!values.id) return false;
    const res = await updateProductAction(values.id, values);
    if (res.success) {
      showToast.success("Product updated successfully");
      setState((p) => ({ ...p, isEditModalOpen: false }));
      await refreshDetails();
      return true;
    }
    showToast.error(!res.success ? res.error : "Failed to update product");
    return false;
  };

  const handleTransferStock = async (values: StockTransferFormValues): Promise<boolean> => {
    const res = await transferStockAction(values);
    if (res.success) {
      showToast.success("Stock transferred successfully");
      setState((p) => ({ ...p, isTransferModalOpen: false }));
      await refreshDetails();
      return true;
    }
    showToast.error(!res.success ? res.error : "Failed to transfer stock");
    return false;
  };

  const handleArchive = async () => {
    const res = await apiClient.execute(
      () => bulkUpdateProductStatusAction({ productIds: [state.currentProduct.id], isActive: false, reason: "Archived from product details" }),
      { loadingMessage: "Archiving product...", successMessage: "Product archived" }
    );
    if (res.success) router.push(ROUTES.PRODUCTS);
  };

  return (
    <div className="max-w-7xl mx-auto w-full space-y-4">
      <ProductDetailsHeader
        product={state.currentProduct}
        onOpenTransfer={() => setState((p) => ({ ...p, isTransferModalOpen: true }))}
        onOpenEdit={() => setState((p) => ({ ...p, isEditModalOpen: true }))}
        onArchive={() => void handleArchive()}
      />

      <Tabs defaultValue="details" className="w-full space-y-4">
        <TabsList className="grid grid-cols-4 max-w-lg">
          <TabsTrigger value="details" className="text-xs gap-1">
            <GoogleIcon name="description" className="text-sm" />
            <span>Details</span>
          </TabsTrigger>
          <TabsTrigger value="stock" className="text-xs gap-1">
            <GoogleIcon name="storefront" className="text-sm" />
            <span>Stock Details</span>
          </TabsTrigger>
          <TabsTrigger value="activities" className="text-xs gap-1">
            <GoogleIcon name="history" className="text-sm" />
            <span>Activities ({state.activities.length})</span>
          </TabsTrigger>
          <TabsTrigger value="barcode" className="text-xs gap-1">
            <GoogleIcon name="qr_code_2" className="text-sm" />
            <span>QR &amp; Barcode</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-0">
          <ProductDetailsTab
            product={state.currentProduct}
            activities={state.activities}
            onOpenEdit={() => setState((p) => ({ ...p, isEditModalOpen: true }))}
          />
        </TabsContent>

        <TabsContent value="stock" className="mt-0">
          <ProductStockTab
            product={state.currentProduct}
            onOpenTransfer={() => setState((p) => ({ ...p, isTransferModalOpen: true }))}
          />
        </TabsContent>

        <TabsContent value="activities" className="mt-0">
          <ProductActivitiesTab activities={state.activities} isLoading={false} />
        </TabsContent>

        <TabsContent value="barcode" className="mt-0">
          <ProductBarcodeTab product={state.currentProduct} />
        </TabsContent>
      </Tabs>

      <ProductFormDialog
        isOpen={state.isEditModalOpen}
        onClose={() => setState((p) => ({ ...p, isEditModalOpen: false }))}
        editingProduct={state.currentProduct}
        categories={categories}
        units={units}
        locations={locations}
        auditReasons={auditReasons}
        onSave={handleSaveProduct}
      />

      <StockTransferDialog
        isOpen={state.isTransferModalOpen}
        onClose={() => setState((p) => ({ ...p, isTransferModalOpen: false }))}
        product={state.currentProduct}
        locations={locations}
        auditReasons={auditReasons}
        onTransfer={handleTransferStock}
      />
    </div>
  );
}
