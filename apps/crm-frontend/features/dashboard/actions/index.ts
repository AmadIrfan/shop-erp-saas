"use server";

import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import { DEFAULT_MINIMAL_TILE_IDS } from "../constants";
import { METRO_DASHBOARD_TILES } from "../constants/tiles";
import type {
  DashboardKpiMetrics,
  DashboardTileConfig,
  MetroTileColor,
  MetroTileSize,
} from "../types";

export async function fetchDashboardMetricsAction(): Promise<ServerActionResult<DashboardKpiMetrics>> {
  try {
    const res = await apiClient.graphql<{ dashboardMetrics: DashboardKpiMetrics }>(
      `query DashboardMetrics {
        dashboardMetrics {
          totalProducts lowStockCount totalCategories todayOrdersCount todayRevenue
          totalCustomers totalKhataBalance godownCount activeHotkeysCount
          isPrinterConnected isBackupConfigured unreadMessagesCount
        }
      }`,
      undefined,
      { silent: true }
    );
    if (res.success && res.data?.dashboardMetrics) {
      return { success: true, data: res.data.dashboardMetrics };
    }
    return {
      success: false,
      error: !res.success ? res.error : "Failed to load dashboard metrics",
    };
  } catch (error) {
    return handleServerError(error, "Failed to load dashboard metrics");
  }
}

export async function fetchDashboardPreferencesAction(): Promise<ServerActionResult<string[]>> {
  try {
    const res = await apiClient.graphql<{ dashboardPreferences: string[] }>(
      `query DashboardPreferences { dashboardPreferences }`,
      undefined,
      { silent: true }
    );
    if (res.success && res.data?.dashboardPreferences && res.data.dashboardPreferences.length > 0) {
      return { success: true, data: res.data.dashboardPreferences };
    }
    return { success: true, data: DEFAULT_MINIMAL_TILE_IDS };
  } catch (error) {
    return handleServerError(error, "Failed to load tile preferences");
  }
}

export async function saveDashboardPreferencesAction(
  tileIds: string[]
): Promise<ServerActionResult<{ success: boolean }>> {
  try {
    const res = await apiClient.graphql<{ saveDashboardPreferences: { success: boolean } }>(
      `mutation SaveDashboardPreferences($tileIds: [String!]!) {
        saveDashboardPreferences(tileIds: $tileIds) { success }
      }`,
      { tileIds },
      { silent: true }
    );
    if (!res.success) {
      return { success: false, error: res.error };
    }
    return { success: true, data: { success: true } };
  } catch (error) {
    return handleServerError(error, "Failed to save tile preferences");
  }
}

export async function fetchDashboardTilesAction(): Promise<
  ServerActionResult<DashboardTileConfig[]>
> {
  try {
    const res = await apiClient.graphql<{
      dashboardTiles: Array<{
        id?: string;
        tileCode?: string;
        title: string;
        subtitle?: string | null;
        icon: string;
        color: string;
        size: string;
        colSpan?: number | null;
        rowSpan?: number | null;
        route: string;
        metricKey?: string | null;
        badgeType?: string | null;
        hotkey?: string | null;
      }>;
    }>(
      `query DashboardTiles {
        dashboardTiles { id tileCode title subtitle icon color size colSpan rowSpan route metricKey badgeType hotkey }
      }`,
      undefined,
      { silent: true }
    );

    if (res.success && res.data?.dashboardTiles && res.data.dashboardTiles.length > 0) {
      const mapped: DashboardTileConfig[] = res.data.dashboardTiles.map((t) => ({
        id: t.tileCode || t.id || "",
        title: t.title,
        subtitle: t.subtitle || "",
        icon: t.icon,
        color: (t.color || "blue") as MetroTileColor,
        size: (t.size || "standard") as MetroTileSize,
        colSpan: t.colSpan ?? (t.size === "wide" ? 2 : 1),
        rowSpan: t.rowSpan ?? 1,
        route: t.route,
        hotkey: t.hotkey || undefined,
        metricKey: (t.metricKey as keyof DashboardKpiMetrics) || undefined,
        badgeType:
          t.badgeType === "none" || !t.badgeType
            ? undefined
            : (t.badgeType as "counter" | "status" | "currency"),
      }));
      return { success: true, data: mapped };
    }
    return { success: true, data: METRO_DASHBOARD_TILES };
  } catch (error) {
    return handleServerError(error, "Failed to load dashboard tiles");
  }
}

export async function updateDashboardTileSizeAction(
  tileCode: string,
  colSpan: number,
  rowSpan: number
): Promise<ServerActionResult<{ tileCode: string; colSpan: number; rowSpan: number }>> {
  try {
    const res = await apiClient.graphql<{
      updateDashboardTileSize: { tileCode: string; colSpan: number; rowSpan: number } | null;
    }>(
      `mutation UpdateDashboardTileSize($tileCode: String!, $colSpan: Int!, $rowSpan: Int!) {
        updateDashboardTileSize(tileCode: $tileCode, colSpan: $colSpan, rowSpan: $rowSpan) {
          tileCode colSpan rowSpan
        }
      }`,
      { tileCode, colSpan, rowSpan },
      { silent: true }
    );
    if (!res.success) return { success: false, error: res.error };
    return { success: true, data: { tileCode, colSpan, rowSpan } };
  } catch (error) {
    return handleServerError(error, "Failed to update tile size");
  }
}

