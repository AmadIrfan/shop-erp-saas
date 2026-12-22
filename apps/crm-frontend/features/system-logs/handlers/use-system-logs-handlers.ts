"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { clearSystemLogsAction, fetchSystemLogsAction } from "../actions";
import { EMPTY_LOGS_SUMMARY } from "../constants";
import type { SystemLogsListResponse, SystemLogsViewState } from "../types";

export function useSystemLogsHandlers(initialData: SystemLogsListResponse) {
  const router = useRouter();
  const [state, setState] = React.useState<SystemLogsViewState>({
    items: initialData.items,
    summary: initialData.summary || EMPTY_LOGS_SUMMARY,
    level: "ALL",
    source: "ALL",
    search: "",
    isLoading: false,
  });

  const refreshLogs = React.useCallback(
    async (overrides?: Partial<Pick<SystemLogsViewState, "level" | "source" | "search">>) => {
      const nextLevel = overrides?.level ?? state.level;
      const nextSource = overrides?.source ?? state.source;
      const nextSearch = overrides?.search ?? state.search;
      setState((prev) => ({
        ...prev,
        level: nextLevel,
        source: nextSource,
        search: nextSearch,
        isLoading: true,
      }));

      const res = await apiClient.execute(
        () =>
          fetchSystemLogsAction({
            level: nextLevel,
            source: nextSource,
            search: nextSearch,
            limit: 200,
          }),
        { silent: true }
      );

      if (res.success && res.data) {
        setState((prev) => ({
          ...prev,
          items: res.data.items,
          summary: res.data.summary,
          isLoading: false,
        }));
      } else {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [state.level, state.search, state.source]
  );

  const handleClearOldLogs = React.useCallback(
    async (olderThanDays = 30) => {
      const res = await apiClient.execute(
        () => clearSystemLogsAction(olderThanDays),
        {
          loadingMessage: "Cleaning old system logs...",
          successMessage: `Cleared logs older than ${olderThanDays} days`,
          toastId: "clear-system-logs-toast",
        }
      );
      if (res.success) {
        await refreshLogs();
      }
    },
    [refreshLogs]
  );

  const handleOpenDetail = React.useCallback(
    (id: string) => {
      router.push(ROUTES.SETTINGS_LOG_DETAILS(id));
    },
    [router]
  );

  return {
    state,
    setState,
    refreshLogs,
    handleClearOldLogs,
    handleOpenDetail,
  };
}
