import { describe, it, expect, vi, beforeEach } from "vitest";
import { Test } from "@nestjs/testing";
import { HealthController } from "../common/health.controller";
import { ReportsService } from "../modules/reports/reports.service";

const { mockExecute, mockGetDailySales } = vi.hoisted(() => ({
  mockExecute: vi.fn(),
  mockGetDailySales: vi.fn(),
}));

vi.mock("@/database", () => ({
  db: { execute: mockExecute },
  getDailySalesReport: mockGetDailySales,
}));

describe("Integration & Smoke Tests: NestJS Health & Reports", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("smoke: HealthController returns ok when PostgreSQL responds", async () => {
    mockExecute.mockResolvedValueOnce([{ "?column?": 1 }]);
    const mod = await Test.createTestingModule({ controllers: [HealthController] }).compile();
    const ctrl = mod.get(HealthController);

    const res = await ctrl.check();
    expect(res.status).toBe("ok");
    expect(res.database).toBe("connected");
    expect(res.uptimeSeconds).toBeGreaterThanOrEqual(0);
  });

  it("resilience: HealthController returns degraded instead of crashing when DB is down", async () => {
    mockExecute.mockRejectedValueOnce(new Error("ECONNREFUSED 127.0.0.1:5432"));
    const mod = await Test.createTestingModule({ controllers: [HealthController] }).compile();
    const ctrl = mod.get(HealthController);

    const res = await ctrl.check();
    expect(res.status).toBe("degraded");
    expect(res.database).toBe("disconnected");
    expect(res.dbError).toContain("ECONNREFUSED");
  });

  it("integration: ReportsService passes date range & store filter to query layer", async () => {
    mockGetDailySales.mockResolvedValueOnce({
      startDate: "2026-12-21",
      endDate: "2026-12-21",
      summary: { netCollectedRevenue: "5000.00" },
    });
    const mod = await Test.createTestingModule({ providers: [ReportsService] }).compile();
    const svc = mod.get(ReportsService);

    const report = await svc.getDailySales("2026-12-21", "2026-12-21", "loc-1");
    expect(mockGetDailySales).toHaveBeenCalledWith({
      startDate: "2026-12-21",
      endDate: "2026-12-21",
      storeLocationId: "loc-1",
    });
    expect(report.summary.netCollectedRevenue).toBe("5000.00");
  });
});
