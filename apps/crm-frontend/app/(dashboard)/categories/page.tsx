import React from "react";
import { CategoriesView } from "@/features/categories";
import { fetchCategoriesAction } from "@/features/categories/actions";

export const metadata = {
  title: "Categories & Verticals | Shop POS",
  description: "Manage product hierarchies, departments, foam grades, and hardware groups",
};

export default async function CategoriesPage() {
  const res = await fetchCategoriesAction({ includeInactive: true });
  const categories = res.success && res.data ? res.data : [];

  return (
    <div className="w-full space-y-2">
      <CategoriesView initialCategories={categories} />
    </div>
  );
}

