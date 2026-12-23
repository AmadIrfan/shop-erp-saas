"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { getCurrentSessionAction, signOutAction } from "@/features/auth/actions";
import { getStoreConfig } from "@/app/setup/actions";
import {
  fetchDashboardMetricsAction,
  fetchDashboardPreferencesAction,
  fetchDashboardTilesAction,
  saveDashboardPreferencesAction,
  updateDashboardTileSizeAction,
} from "../actions";
import { useLiveShiftClock } from "../hooks/use-live-shift-clock";
import { useDashboardHotkeys } from "../hooks/use-dashboard-hotkeys";
import { dashboardCache } from "../hooks/use-dashboard-cache";
import {
  INITIAL_DASHBOARD_STATE,
  INITIAL_DASHBOARD_METRICS,
  DEFAULT_MINIMAL_TILE_IDS,
  METRO_DASHBOARD_TILES,
} from "../constants";
import type { DashboardComponentState, DashboardTileConfig } from "../types";

export interface UseDashboardHandlersProps {
  initialTileIds?: string[];
}

export function useDashboardHandlers(props?: UseDashboardHandlersProps) {
  const router = useRouter();
  const timeString = useLiveShiftClock();
  const initialIds = props?.initialTileIds?.length ? props.initialTileIds : DEFAULT_MINIMAL_TILE_IDS;

  const [state, setState] = React.useState<DashboardComponentState>({
    ...INITIAL_DASHBOARD_STATE,
    configuredTileIds: initialIds,
    pendingTileIds: initialIds,
  });

  React.useEffect(() => {
    let isMounted = true;
    async function loadDashboard() {
      try {
        const [session, store, metricsRes, prefsRes, tilesRes] = await Promise.all([
          getCurrentSessionAction(),
          getStoreConfig(),
          apiClient.execute(() => fetchDashboardMetricsAction(), { silent: true }),
          apiClient.execute(() => fetchDashboardPreferencesAction(), { silent: true }),
          apiClient.execute(() => fetchDashboardTilesAction(), { silent: true }),
        ]);

        if (!isMounted) return;
        if (!session) {
          router.replace(ROUTES.LOGIN);
          return;
        }

        const metrics = metricsRes.success ? metricsRes.data : INITIAL_DASHBOARD_METRICS;
        const allTiles = tilesRes.success && tilesRes.data && tilesRes.data.length > 0
          ? tilesRes.data
          : METRO_DASHBOARD_TILES;
        const dbTileIds = prefsRes.success && prefsRes.data && prefsRes.data.length > 0
          ? prefsRes.data
          : (dashboardCache.get() || DEFAULT_MINIMAL_TILE_IDS);
        dashboardCache.set(dbTileIds);

        setState((prev) => ({
          ...prev,
          isLoading: false,
          session,
          store: store ? { ...store, phone: store.phone ?? null, email: store.email ?? null, taxRegistrationNumber: store.taxRegistrationNumber ?? null } : null,
          metrics,
          allTiles,
          configuredTileIds: dbTileIds,
          pendingTileIds: dbTileIds,
        }));
      } catch {
        if (isMounted) router.replace(ROUTES.LOGIN);
      }
    }

    loadDashboard();
    return () => { isMounted = false; };
  }, [router]);

  useDashboardHotkeys(router);

  const handleTileClick = React.useCallback((route: string) => router.push(route), [router]);
  const handleLaunchPos = React.useCallback(() => router.push("/pos"), [router]);

  const handleSignOut = React.useCallback(async () => {
    await apiClient.execute(() => signOutAction(), { loadingMessage: "Signing out...", successMessage: "Signed out successfully", toastId: "dashboard-signout-toast" });
    router.push(ROUTES.LOGIN);
  }, [router]);

  const handleSearchChange = React.useCallback((searchFilter: string) => setState((p) => ({ ...p, searchFilter })), []);
  const handleOpenConfigure = React.useCallback(() => setState((p) => ({ ...p, isConfigureDialogOpen: true, pendingTileIds: [...p.configuredTileIds] })), []);
  const handleCloseConfigure = React.useCallback(() => setState((p) => ({ ...p, isConfigureDialogOpen: false })), []);
  const handleOpenTrash = React.useCallback(() => setState((p) => ({ ...p, isTrashOpen: true })), []);
  const handleCloseTrash = React.useCallback(() => setState((p) => ({ ...p, isTrashOpen: false })), []);

  const handleToggleTile = React.useCallback((id: string) => {
    setState((p) => ({
      ...p,
      pendingTileIds: p.pendingTileIds.includes(id)
        ? p.pendingTileIds.filter((t) => t !== id)
        : [...p.pendingTileIds, id],
    }));
  }, []);

  const handleMoveTile = React.useCallback((from: number, to: number) => {
    setState((p) => {
      if (to < 0 || to >= p.pendingTileIds.length) return p;
      const copy = [...p.pendingTileIds];
      [copy[from], copy[to]] = [copy[to], copy[from]];
      return { ...p, pendingTileIds: copy };
    });
  }, []);
  const handleMoveTileUp = React.useCallback((i: number) => handleMoveTile(i, i - 1), [handleMoveTile]);
  const handleMoveTileDown = React.useCallback((i: number) => handleMoveTile(i, i + 1), [handleMoveTile]);

  const handleSelectAllTiles = React.useCallback(
    () => setState((p) => ({ ...p, pendingTileIds: p.allTiles.map((t) => t.id) })),
    []
  );
  const handleResetMinimalTiles = React.useCallback(
    () => setState((p) => ({ ...p, pendingTileIds: [...DEFAULT_MINIMAL_TILE_IDS] })),
    []
  );

  const handleSaveConfiguredTiles = React.useCallback(async () => {
    setState((p) => ({ ...p, isSavingTiles: true }));
    const newIds = state.pendingTileIds;
    dashboardCache.set(newIds);
    await apiClient.execute(() => saveDashboardPreferencesAction(newIds), {
      loadingMessage: "Saving custom layout...",
      successMessage: "Dashboard tiles updated!",
      toastId: "save-tiles-toast",
    });
    setState((p) => ({ ...p, isSavingTiles: false, configuredTileIds: newIds, isConfigureDialogOpen: false }));
  }, [state.pendingTileIds]);

  const handleResizeTile = React.useCallback(async (tileCode: string, colSpan: number, rowSpan: number) => {
    setState((p) => ({
      ...p,
      allTiles: p.allTiles.map((t) =>
        t.id === tileCode ? { ...t, colSpan, rowSpan, size: `${colSpan}x${rowSpan}` } : t
      ),
    }));
    await apiClient.execute(() => updateDashboardTileSizeAction(tileCode, colSpan, rowSpan), {
      silent: true,
    });
  }, []);

  const visibleTiles = React.useMemo<DashboardTileConfig[]>(() => {
    const tileMap = new Map(state.allTiles.map((t) => [t.id, t]));
    const ordered = state.configuredTileIds
      .map((id) => tileMap.get(id))
      .filter((t): t is DashboardTileConfig => Boolean(t));

    const q = state.searchFilter.trim().toLowerCase();
    if (!q) return ordered;
    return ordered.filter((t) =>
      t.title.toLowerCase().includes(q) ||
      t.subtitle.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q) ||
      t.hotkey?.toLowerCase().includes(q)
    );
  }, [state.allTiles, state.configuredTileIds, state.searchFilter]);

  return {
    state,
    timeString,
    visibleTiles,
    isSavingTiles: state.isSavingTiles,
    handleTileClick,
    handleLaunchPos,
    handleSignOut,
    handleSearchChange,
    handleOpenConfigure,
    handleCloseConfigure,
    handleOpenTrash,
    handleCloseTrash,
    handleToggleTile,
    handleMoveTileUp,
    handleMoveTileDown,
    handleSelectAllTiles,
    handleResetMinimalTiles,
    handleSaveConfiguredTiles,
    handleResizeTile,
  };
}
