import { INITIAL_SETUP_VALUES } from "../constants";
import type { SetupFormValues } from "../types";

const SETUP_DRAFT_STORAGE_KEY = "shop_pos_setup_draft_v2";

/**
 * Synchronously retrieves cached setup form values from browser localStorage.
 */
export function getLocalSetupDraft(): SetupFormValues | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SETUP_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return { ...INITIAL_SETUP_VALUES, ...parsed };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Synchronously saves partial setup form values to browser localStorage.
 */
export function saveLocalSetupDraft(values: Partial<SetupFormValues>): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getLocalSetupDraft() || INITIAL_SETUP_VALUES;
    const merged = { ...existing, ...values };
    window.localStorage.setItem(SETUP_DRAFT_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota or disabled localStorage exceptions
  }
}

/**
 * Clears cached setup draft from browser localStorage upon successful setup.
 */
export function clearLocalSetupDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SETUP_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore exceptions
  }
}

/**
 * Determines whether essential Step 1 parameters exist in the draft.
 */
export function hasValidStep1Data(values?: Partial<SetupFormValues> | null): boolean {
  if (!values) return false;
  return Boolean(values.storeName?.trim() && values.currencyCode?.trim());
}

/**
 * Merges local and remote draft values with fallback defaults.
 */
export function mergeSetupDrafts(
  local?: Partial<SetupFormValues> | null,
  remote?: Record<string, unknown> | Partial<SetupFormValues> | null,
  current?: Partial<SetupFormValues> | null
): SetupFormValues {
  return {
    ...INITIAL_SETUP_VALUES,
    ...(local || {}),
    ...(remote || {}),
    ...(current || {}),
  } as SetupFormValues;
}

/**
 * Transforms flat setup form values into backend payload with nested backup config.
 */
export function buildSetupPayload(values: SetupFormValues) {
  return {
    ...values,
    thermalPrinterName: values.thermalPrinterName || undefined,
    a4PrinterName: values.a4PrinterName || undefined,
    loadSampleProducts: Boolean(values.loadSampleProducts),
    backupConfiguration: {
      backupDestination: values.backupDestination,
      destinationPath: values.destinationPath,
      frequency: values.backupFrequency,
      backupTime: values.backupTime,
      retentionDays: values.backupRetentionDays,
      includeLedgers: values.backupIncludeLedgers,
      includeSalesHistory: values.backupIncludeSalesHistory,
      isAutoBackupEnabled: values.isAutoBackupEnabled,
    },
  };
}
