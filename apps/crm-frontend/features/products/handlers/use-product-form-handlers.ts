"use client";

import { useCallback } from "react";
import type { CategoryItem } from "../types";

interface UseProductFormHandlersParams {
  categories: CategoryItem[];
  onSetFieldValue: (field: string, value: unknown) => void;
}

export function useProductFormHandlers({
  categories,
  onSetFieldValue,
}: UseProductFormHandlersParams) {
  const syncPrimaryCategory = useCallback(
    (primaryId: string) => {
      onSetFieldValue("primaryCategoryId", primaryId);
      const parentCat = categories.find((c) => c.id === primaryId);
      if (parentCat) {
        onSetFieldValue("categoryId", parentCat.id);
        onSetFieldValue("subcategoryId", "");
        return;
      }
      for (const cat of categories) {
        const sub = cat.subcategories?.find((s) => s.id === primaryId);
        if (sub) {
          onSetFieldValue("categoryId", cat.id);
          onSetFieldValue("subcategoryId", sub.id);
          return;
        }
      }
    },
    [categories, onSetFieldValue]
  );

  const handleAutoCalculatePrice = useCallback(
    (costPrice: string, markupPercent: number) => {
      const cost = parseFloat(costPrice);
      if (!isNaN(cost) && cost > 0) {
        onSetFieldValue("price", (cost * (1 + markupPercent / 100)).toFixed(2));
      }
    },
    [onSetFieldValue]
  );

  const handleGenerateBarcode = useCallback(() => {
    const digits = `${Date.now().toString().slice(-9)}${Math.floor(1000 + Math.random() * 9000)}`;
    onSetFieldValue("barcode", digits);
  }, [onSetFieldValue]);

  const handleCategorySelectionChange = useCallback(
    (vals: string[], currentPrimaryId: string) => {
      onSetFieldValue("categoryIds", vals);
      if (vals.length === 0) {
        onSetFieldValue("primaryCategoryId", "");
        onSetFieldValue("categoryId", "");
        onSetFieldValue("subcategoryId", "");
      } else if (!vals.includes(currentPrimaryId)) {
        syncPrimaryCategory(vals[0]);
      }
    },
    [onSetFieldValue, syncPrimaryCategory]
  );

  return {
    syncPrimaryCategory,
    handleAutoCalculatePrice,
    handleGenerateBarcode,
    handleCategorySelectionChange,
  };
}
