"use client";

import React, { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ProductDetailsTab } from "./product-details-tab";
import { ProductDetailsHeader } from "./product-details-header";
import { ProductStockTab } from "./product-stock-tab";
import { ProductActivitiesTab } from "./product-activities-tab";
import { ProductBarcodeTab } from "./product-barcode-tab";
import { ProductFormDialog } from "../product-form-dialog";
import { StockTransferDialog } from "../stock-transfer-dialog";
import { updateProductAction, transferStockAction } from "@/features/products/actions";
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

export function ProductDetailsView({
  product,
  initialActivities,
  categories,
  units,
  locations,
  auditReasons = [],
}: ProductDetailsViewProps) {
  const [currentProduct, setCurrentProduct] = useState<ProductItem>(product);
  const [activities] = useState<ProductActivityItem[]>(initialActivities);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState<boolean>(false);

  const handleSaveProduct = async (values: ProductFormValues): Promise<boolean> => {
    if (!values.id) return false;
    const res = await updateProductAction(values.id, values);
    if (res.success) {
      setCurrentProduct((prev) => ({
        ...prev,
        name: values.name,
        sku: values.sku,
        barcode: values.barcode || null,
        brand: values.brand || null,
        price: values.price,
        costPrice: values.costPrice || null,
        minStockThreshold: Number(values.minStockThreshold) || prev.minStockThreshold,
      }));
      showToast.success("Product updated successfully");
      setIsEditModalOpen(false);
      return true;
    }
    showToast.error(!res.success ? res.error : "Failed to update product");
    return false;
  };

  const handleTransferStock = async (values: StockTransferFormValues): Promise<boolean> => {
    const res = await transferStockAction(values);
    if (res.success) {
      showToast.success("Stock transferred successfully");
      setIsTransferModalOpen(false);
      window.location.reload();
      return true;
    }
    showToast.error(!res.success ? res.error : "Failed to transfer stock");
    return false;
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Breadcrumb */}
      <ProductDetailsHeader
        product={currentProduct}
        onOpenTransfer={() => setIsTransferModalOpen(true)}
        onOpenEdit={() => setIsEditModalOpen(true)}
      />

      {/* Main Tabs */}
      <Tabs defaultValue="details" className="w-full space-y-4">
        <TabsList className="grid grid-cols-4 max-w-lg">
          <TabsTrigger value="details" className="text-xs gap-1">
            <GoogleIcon name="description" className="text-sm" />
            <span>Details</span>
          </TabsTrigger>
          <TabsTrigger value="stock" className="text-xs gap-1">
            <GoogleIcon name="warehouse" className="text-sm" />
            <span>Stock Details</span>
          </TabsTrigger>
          <TabsTrigger value="activities" className="text-xs gap-1">
            <GoogleIcon name="history" className="text-sm" />
            <span>Activities</span>
          </TabsTrigger>
          <TabsTrigger value="barcode" className="text-xs gap-1">
            <GoogleIcon name="qr_code_2" className="text-sm" />
            <span>QR & Barcode</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-0">
          <ProductDetailsTab product={currentProduct} />
        </TabsContent>

        <TabsContent value="stock" className="mt-0">
          <ProductStockTab product={currentProduct} onOpenTransfer={() => setIsTransferModalOpen(true)} />
        </TabsContent>

        <TabsContent value="activities" className="mt-0">
          <ProductActivitiesTab activities={activities} isLoading={false} />
        </TabsContent>

        <TabsContent value="barcode" className="mt-0">
          <ProductBarcodeTab product={currentProduct} />
        </TabsContent>
      </Tabs>

      {/* Edit & Transfer Dialogs */}
      <ProductFormDialog
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        editingProduct={currentProduct}
        categories={categories}
        units={units}
        locations={locations}
        auditReasons={auditReasons}
        onSave={handleSaveProduct}
      />

      <StockTransferDialog
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        product={currentProduct}
        locations={locations}
        auditReasons={auditReasons}
        onTransfer={handleTransferStock}
      />
    </div>
  );
}
