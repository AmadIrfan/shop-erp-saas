import React from "react";
import { notFound } from "next/navigation";
import { CategoryDetailsView } from "@/features/categories";
import {
  fetchCategoryByIdAction,
  fetchCategoriesAction,
  fetchCategoryActivitiesAction,
} from "@/features/categories/actions";

interface CategoryDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function CategoryDetailsPage({ params }: CategoryDetailsPageProps) {
  const { id } = await params;

  const [catRes, allCatsRes, actRes] = await Promise.all([
    fetchCategoryByIdAction(id),
    fetchCategoriesAction({ includeInactive: true }),
    fetchCategoryActivitiesAction(id),
  ]);

  if (!catRes.success || !catRes.data) {
    notFound();
  }

  const category = catRes.data;
  const allCategories = allCatsRes.success && allCatsRes.data ? allCatsRes.data : [];
  const activities = actRes.success && actRes.data ? actRes.data : [];

  return (
    <div className="w-full space-y-2">
      <CategoryDetailsView
        initialCategory={category}
        initialActivities={activities}
        allCategories={allCategories}
      />
    </div>
  );
}
