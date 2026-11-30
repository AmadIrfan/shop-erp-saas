import React from "react";
import { notFound } from "next/navigation";
import { ProductDetailsView } from "@/features/products";
import {
  fetchProductByIdAction,
  fetchProductsMetadataAction,
  fetchProductActivitiesAction,
} from "@/features/products/actions";

interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const { id } = await params;

  const [prodRes, metaRes, actRes] = await Promise.all([
    fetchProductByIdAction(id),
    fetchProductsMetadataAction(),
    fetchProductActivitiesAction(id),
  ]);

  if (!prodRes.success || !prodRes.data) {
    notFound();
  }

  const product = prodRes.data;
  const categories = metaRes.success && metaRes.data ? metaRes.data.categories : [];
  const units = metaRes.success && metaRes.data ? metaRes.data.units : [];
  const locations = metaRes.success && metaRes.data ? metaRes.data.stockLocations : [];
  const auditReasons = metaRes.success && metaRes.data ? metaRes.data.auditReasons : [];
  const activities = actRes.success && actRes.data ? actRes.data : [];

  return (
    <div className="w-full space-y-2">
      <ProductDetailsView
        product={product}
        initialActivities={activities}
        categories={categories}
        units={units}
        locations={locations}
        auditReasons={auditReasons}
      />
    </div>
  );
}

