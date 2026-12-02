import React from "react";
import { LowStockPageView, fetchLowStockReportAction } from "@/features/inventory";
import { fetchAuditReasonsAction } from "@/features/products/actions/queries";
import { resolveAuditActor } from "@/features/products/actions/bulk-import-actions";
import { fetchPosMetadataAction } from "@/features/pos/actions";

export const dynamic = "force-dynamic";

export default async function LowStockPage() {
  const [reportRes, reasonsRes, posMetaRes, actor] = await Promise.all([
    fetchLowStockReportAction(),
    fetchAuditReasonsAction(),
    fetchPosMetadataAction(),
    resolveAuditActor(),
  ]);

  const initialReport =
    reportRes.success && reportRes.data
      ? reportRes.data
      : {
          locations: [],
          products: [],
          summary: {
            totalAlerts: 0,
            outOfStockCount: 0,
            totalDeficitUnits: 0,
            estimatedRestockCost: "0.00",
          },
        };

  const auditReasons = reasonsRes.success && reasonsRes.data ? reasonsRes.data : [];
  const currencySymbol = posMetaRes.success && posMetaRes.data?.store?.currencySymbol ? posMetaRes.data.store.currencySymbol : "Rs";

  return (
    <LowStockPageView
      initialReport={initialReport}
      auditReasons={auditReasons}
      currencySymbol={currencySymbol}
      performedBy={actor}
    />
  );
}
