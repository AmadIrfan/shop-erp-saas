import React from "react";
import { ReportsPageView, fetchDailySalesReportAction } from "@/features/reports";
import { fetchPosMetadataAction } from "@/features/pos/actions";

export const dynamic = "force-dynamic";

function todayYmd(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default async function ReportsPage() {
  const today = todayYmd();
  const [reportRes, posMetaRes] = await Promise.all([
    fetchDailySalesReportAction({ startDate: today, endDate: today }),
    fetchPosMetadataAction(),
  ]);

  const initialReport =
    reportRes.success && reportRes.data
      ? reportRes.data
      : {
          startDate: today,
          endDate: today,
          locations: [],
          summary: {
            grossSales: "0.00",
            totalTax: "0.00",
            totalDiscount: "0.00",
            netCollectedRevenue: "0.00",
            paidOrdersCount: 0,
            unpaidOrdersCount: 0,
            unpaidTotal: "0.00",
            voidedOrdersCount: 0,
            voidedTotal: "0.00",
            totalItemsSold: 0,
            averageOrderValue: "0.00",
          },
          paymentBreakdown: [],
          cashierBreakdown: [],
          topProducts: [],
          trend: [],
          orders: [],
        };

  const store = posMetaRes.success && posMetaRes.data?.store ? posMetaRes.data.store : null;

  return <ReportsPageView initialReport={initialReport} store={store} />;
}
