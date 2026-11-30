"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { showToast } from "@/lib/toast";
import { apiClient } from "@/lib/api-client";
import { importStoreBackup } from "@/app/setup/actions";
import { INITIAL_BACKUP_RESTORE_STATE, SAMPLE_STORE_BACKUP } from "../constants";
import type { BackupRestoreState } from "../types";
import type { StoreBackupData } from "@/types/contracts";

export function useBackupHandlers() {
  const router = useRouter();
  const [state, setState] = React.useState<BackupRestoreState>(INITIAL_BACKUP_RESTORE_STATE);

  const handleSelectSample = React.useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedBackup: SAMPLE_STORE_BACKUP,
      error: null,
    }));
    showToast.success("Loaded Al-Madina Supermarket sample backup", { id: "sample-loaded" });
  }, []);

  const handleFileChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text) as StoreBackupData;

        if (!parsed.store?.storeName) {
          throw new Error("Invalid backup: missing store.storeName");
        }
        if (!parsed.owner?.email) {
          throw new Error("Invalid backup: missing owner.email");
        }

        setState((prev) => ({
          ...prev,
          selectedBackup: parsed,
          error: null,
        }));
        showToast.success(`Loaded backup for "${parsed.store.storeName}"`, { id: "backup-parsed" });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to parse backup JSON file";
        setState((prev) => ({ ...prev, error: msg }));
        showToast.error(msg, { id: "backup-parse-err" });
      }
    };
    reader.readAsText(file);
  }, []);

  const handleRestore = React.useCallback(async () => {
    if (!state.selectedBackup) {
      showToast.error("Please select or upload a backup file first");
      return;
    }

    setState((prev) => ({ ...prev, isRestoring: true }));

    const res = await apiClient.execute(
      () => importStoreBackup(state.selectedBackup as StoreBackupData),
      {
        loadingMessage: "Restoring store database from backup...",
        successMessage: "Store restored successfully! Launching terminal...",
        toastId: "restore-toast",
      }
    );

    setState((prev) => ({ ...prev, isRestoring: false }));

    if (res.success) {
      setTimeout(() => {
        router.push("/");
      }, 1000);
    }
  }, [state.selectedBackup, router]);

  const handleClear = React.useCallback(() => {
    setState(INITIAL_BACKUP_RESTORE_STATE);
  }, []);

  return {
    state,
    handleSelectSample,
    handleFileChange,
    handleRestore,
    handleClear,
  };
}
