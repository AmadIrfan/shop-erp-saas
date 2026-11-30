"use client";

import React, { useState, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import { ProductsToolbar } from "./products-toolbar";
import { ProductsTable } from "./products-table";
import { ProductFormDialog } from "./product-form-dialog";
import { BulkImportDialog } from "./bulk-import-dialog";
import { CategoryManagerDialog } from "./category-manager-dialog";
import { StockTransferDialog } from "./stock-transfer-dialog";
import { ProductQrDialog } from "./product-qr-dialog";
import { ProductActivityDialog } from "./product-activity-dialog";
import { useProductsHandlers } from "../handlers/use-products-handlers";
import { useEntityShortcuts } from "@/features/shortcuts";
import { useCatalogStore } from "@/stores/use-catalog-store";
import type { StoreMetadataSummary } from "@/features/dashboard/types";
import { fetchProductsAction } from "../actions";
import { bulkUpdateProductStatusAction } from "../actions/bulk-import-actions";
import type {
  ProductItem,
  CategoryItem,
  UnitOfMeasureItem,
  AuditReasonItem,
} from "../types";

export interface ProductsViewProps {
  initialProducts: ProductItem[];
  categories: CategoryItem[];
  units: UnitOfMeasureItem[];
  stockLocations: Array<{ id: string; name: string; code: string; type: string }>;
  auditReasons?: AuditReasonItem[];
  storeConfig?: StoreMetadataSummary | null;
}

export function ProductsView({
  initialProducts,
  categories,
  units,
  stockLocations,
  auditReasons = [],
  storeConfig = null,
}: ProductsViewProps) {
  const hydrateCatalog = useCatalogStore((s) => s.hydrateCatalog);
  const setStoreProducts = useCatalogStore((s) => s.setProducts);

  React.useEffect(() => {
    hydrateCatalog({
      storeConfig,
      categories,
      units,
      stockLocations,
      auditReasons,
      products: initialProducts,
    });
  }, [hydrateCatalog, storeConfig, categories, units, stockLocations, auditReasons, initialProducts]);

  const [viewState, setViewState] = useState<{ products: ProductItem[]; isRefreshing: boolean; selectedIds: string[] }>({
    products: initialProducts,
    isRefreshing: false,
    selectedIds: [],
  });

  const handleRefresh = useCallback(async () => {
    setViewState((prev) => ({ ...prev, isRefreshing: true }));
    const res = await fetchProductsAction();
    const next = res.success && res.data ? res.data : [];
    setStoreProducts(next);
    setViewState({ products: next, isRefreshing: false, selectedIds: [] });
  }, [setStoreProducts]);

  const handleArchiveProducts = useCallback(async (ids: string[]) => {
    if (!ids.length) return;
    const res = await apiClient.execute(
      () => bulkUpdateProductStatusAction({ productIds: ids, isActive: false, reason: "Archived from catalog" }),
      { loadingMessage: "Archiving product(s)...", successMessage: `${ids.length} product(s) archived` }
    );
    if (res.success) await handleRefresh();
  }, [handleRefresh]);

  const handlers = useProductsHandlers({ onRefreshData: handleRefresh });
  const { state } = handlers;

  useEntityShortcuts({
    onNew: () => handlers.handleOpenAddProduct(),
    onRefresh: handleRefresh,
  });

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === "F4") { e.preventDefault(); handlers.handleOpenBulkImport(); } };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlers]);

  // Filter products by search and category and location
  const filteredProducts = useMemo(() => {
    let list = viewState.products;
    if (state.selectedCategoryId !== "ALL") {
      list = list.filter(
        (p) =>
          p.categoryId === state.selectedCategoryId ||
          p.subcategoryId === state.selectedCategoryId
      );
    }
    if (state.selectedLocationId !== "ALL") {
      list = list.filter((p) =>
        p.locations.some(
          (loc) => loc.locationId === state.selectedLocationId && loc.quantity > 0
        )
      );
    }
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.barcode && p.barcode.toLowerCase().includes(q)) ||
          (p.brand && p.brand.toLowerCase().includes(q))
      );
    }
    return list;
  }, [viewState.products, state.selectedCategoryId, state.selectedLocationId, state.searchQuery]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <PageBackButton href={ROUTES.HOME} label="Dashboard" />
            <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <GoogleIcon name="inventory_2" className="text-primary text-2xl" />
              Inventory & Catalog Management
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time multi-store stock, scannable QR &amp; barcodes, normalized UOM, and audit trail.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-xs text-muted-foreground font-mono bg-card px-3 py-1.5 rounded-md border border-border shadow-2xs">
            Catalog: <strong className="text-foreground">{viewState.products.length}</strong> items
          </div>
        </div>
      </div>

      <ProductsToolbar
        searchQuery={state.searchQuery} onSearchChange={handlers.handleSearchChange}
        selectedCategoryId={state.selectedCategoryId} onCategoryChange={handlers.handleCategoryChange}
        selectedLocationId={state.selectedLocationId} onLocationChange={handlers.handleLocationChange}
        categories={categories} locations={stockLocations}
        onOpenAddProduct={handlers.handleOpenAddProduct} onOpenBulkImport={handlers.handleOpenBulkImport}
        onOpenCategories={handlers.handleOpenCategories} filteredCount={filteredProducts.length} totalCount={viewState.products.length}
      />

      {viewState.selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-md border border-primary/30 bg-primary/5 text-xs">
          <span className="font-semibold text-foreground">{viewState.selectedIds.length} product(s) selected</span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="destructive" size="sm" onClick={() => void handleArchiveProducts(viewState.selectedIds)}>
              <GoogleIcon name="delete" className="text-sm" /><span>Disable / Archive Selected</span>
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setViewState((p) => ({ ...p, selectedIds: [] }))}>Clear</Button>
          </div>
        </div>
      )}

      <ProductsTable
        products={filteredProducts} isLoading={viewState.isRefreshing} selectedIds={viewState.selectedIds}
        onToggleSelect={(id) => setViewState((p) => ({ ...p, selectedIds: p.selectedIds.includes(id) ? p.selectedIds.filter((x) => x !== id) : [...p.selectedIds, id] }))}
        onToggleSelectAll={() => setViewState((p) => ({ ...p, selectedIds: p.selectedIds.length === filteredProducts.length ? [] : filteredProducts.map((x) => x.id) }))}
        onEdit={handlers.handleOpenEditProduct} onViewQr={handlers.handleOpenQr}
        onViewHistory={handlers.handleOpenActivity} onTransfer={handlers.handleOpenTransfer}
        onArchive={(prod) => void handleArchiveProducts([prod.id])}
      />

      <ProductFormDialog isOpen={state.isProductModalOpen} onClose={handlers.handleCloseProductModal} editingProduct={state.editingProduct} categories={categories} units={units} locations={stockLocations} auditReasons={auditReasons} onSave={handlers.handleSaveProduct} />
      <CategoryManagerDialog isOpen={state.isCategoryModalOpen} onClose={handlers.handleCloseCategories} categories={categories} onSaveCategory={handlers.handleSaveCategory} />
      <StockTransferDialog isOpen={state.isTransferModalOpen} onClose={handlers.handleCloseTransfer} product={state.transferProduct} locations={stockLocations} auditReasons={auditReasons} onTransfer={handlers.handleTransferStock} />
      <ProductQrDialog isOpen={state.isQrModalOpen} onClose={handlers.handleCloseQr} product={state.qrProduct} />
      <ProductActivityDialog isOpen={state.isActivityModalOpen} onClose={handlers.handleCloseActivity} product={state.activityProduct} activities={state.activities} isLoading={state.isLoadingActivities} />
      <BulkImportDialog isOpen={state.isBulkImportModalOpen} onClose={handlers.handleCloseBulkImport} categories={categories} onImported={handleRefresh} />
    </div>
  );
}

