// @vitest-environment jsdom
import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ReportsZPrintable } from "../components/reports-z-printable";

describe("Component Test: ReportsZPrintable", () => {
  it("renders store header, net collected revenue, tender breakdown, and audit totals", () => {
    render(
      <ReportsZPrintable
        store={{ storeName: "THS Flagship", currencyCode: "PKR", currencySymbol: "Rs", phone: "+923001112233" }}
        selectedLocationName="Main Store"
        report={{
          startDate: "2026-12-21",
          endDate: "2026-12-21",
          locations: [],
          summary: {
            grossSales: "10000.00",
            totalTax: "500.00",
            totalDiscount: "200.00",
            netCollectedRevenue: "10300.00",
            paidOrdersCount: 5,
            unpaidOrdersCount: 1,
            unpaidTotal: "2500.00",
            voidedOrdersCount: 1,
            voidedTotal: "800.00",
            totalItemsSold: 12,
            averageOrderValue: "2060.00",
          },
          paymentBreakdown: [
            { code: "CASH", displayName: "Cash", icon: "payments", amount: 7300, count: 4 },
            { code: "RAAST", displayName: "Raast QR", icon: "qr_code", amount: 3000, count: 1 },
          ],
          cashierBreakdown: [{ cashierName: "Amad Irfan", ordersCount: 5, totalAmount: 10300 }],
          topProducts: [],
          trend: [],
          orders: [],
        }}
      />
    );

    const text = document.body.textContent || "";
    expect(text).toContain("THS Flagship");
    expect(text).toContain("END-OF-DAY Z-REPORT");
    expect(text).toContain("Rs 10300.00");
    expect(text).toContain("Cash (4)");
    expect(text).toContain("Raast QR (1)");
    expect(text).toContain("Amad Irfan (5)");
    expect(screen.getByText("NET COLLECTED")).toBeTruthy();
  });
});
