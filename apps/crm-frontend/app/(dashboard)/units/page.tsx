import React from "react";
import { fetchAllUnitsAction } from "@/features/units/actions";
import { UnitsPageView } from "@/features/units/components/units-page-view";

export const metadata = {
  title: "Stock Units | Store POS",
  description: "Create, deactivate, migrate, and delete units of measure in PostgreSQL.",
};

export default async function UnitsPage() {
  const res = await fetchAllUnitsAction();
  const initialUnits = res.success && res.data ? res.data : [];
  return <UnitsPageView initialUnits={initialUnits} />;
}
