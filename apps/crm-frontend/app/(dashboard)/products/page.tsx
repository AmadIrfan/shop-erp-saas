import React from "react";
import { ProductsView } from "@/features/products";
import { fetchProductsMetadataAction, fetchProductsAction } from "@/features/products/actions";
import { getStoreConfig } from "@/app/setup/actions";

export const metadata = {
  title: "Inventory & Products | Shop POS",
  description: "Enterprise Inventory, Multi-Store Stock, Barcodes and Categories",
};

export default async function ProductsPage() {
  const [metaRes, prodsRes, storeConfig] = await Promise.all([
    fetchProductsMetadataAction(),
    fetchProductsAction(),
    getStoreConfig(),
  ]);

  const units = metaRes.success && metaRes.data ? metaRes.data.units : [];
  const categories = metaRes.success && metaRes.data ? metaRes.data.categories : [];
  const stockLocations = metaRes.success && metaRes.data ? metaRes.data.stockLocations : [];
  const auditReasons = metaRes.success && metaRes.data ? metaRes.data.auditReasons : [];
  const initialProducts = prodsRes.success && prodsRes.data ? prodsRes.data : [];

  return (
    <div className="max-w-7xl mx-auto w-full space-y-2">
      <ProductsView
        initialProducts={initialProducts}
        categories={categories}
        units={units}
        stockLocations={stockLocations}
        auditReasons={auditReasons}
        storeConfig={storeConfig}
      />
    </div>
  );
}

