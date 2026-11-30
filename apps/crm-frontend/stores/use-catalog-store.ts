"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { StoreMetadataSummary } from "@/features/dashboard/types";
import type {
  ProductItem,
  CategoryItem,
  UnitOfMeasureItem,
  AuditReasonItem,
} from "@/features/products/types";

export interface StoreLocationItem {
  id: string;
  name: string;
  code: string;
}

interface CatalogCacheState {
  storeConfig: StoreMetadataSummary | null;
  categories: CategoryItem[];
  units: UnitOfMeasureItem[];
  stockLocations: StoreLocationItem[];
  auditReasons: AuditReasonItem[];
  products: ProductItem[];
  lastSyncedAt: number | null;
  hydrateCatalog: (payload: {
    storeConfig?: StoreMetadataSummary | null;
    categories?: CategoryItem[];
    units?: UnitOfMeasureItem[];
    stockLocations?: StoreLocationItem[];
    auditReasons?: AuditReasonItem[];
    products?: ProductItem[];
  }) => void;
  setProducts: (products: ProductItem[]) => void;
  setStoreConfig: (storeConfig: StoreMetadataSummary | null) => void;
  clearCache: () => void;
}

export const useCatalogStore = create<CatalogCacheState>()(
  persist(
    (set) => ({
      storeConfig: null,
      categories: [],
      units: [],
      stockLocations: [],
      auditReasons: [],
      products: [],
      lastSyncedAt: null,
      hydrateCatalog: (payload) =>
        set((state) => ({
          storeConfig: payload.storeConfig !== undefined ? payload.storeConfig : state.storeConfig,
          categories: payload.categories ?? state.categories,
          units: payload.units ?? state.units,
          stockLocations: payload.stockLocations ?? state.stockLocations,
          auditReasons: payload.auditReasons ?? state.auditReasons,
          products: payload.products ?? state.products,
          lastSyncedAt: Date.now(),
        })),
      setProducts: (products) => set({ products, lastSyncedAt: Date.now() }),
      setStoreConfig: (storeConfig) => set({ storeConfig }),
      clearCache: () =>
        set({
          categories: [],
          units: [],
          stockLocations: [],
          auditReasons: [],
          products: [],
          lastSyncedAt: null,
        }),
    }),
    {
      name: "shops-crm-catalog-cache",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        storeConfig: state.storeConfig,
        categories: state.categories,
        units: state.units,
        stockLocations: state.stockLocations,
        auditReasons: state.auditReasons,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);
