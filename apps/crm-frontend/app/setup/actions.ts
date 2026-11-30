"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import type {
  Currency, Country, PaymentMethod, IndustryTemplate,
  StockLocation, KeyboardShortcut, BackupConfiguration, SetupStep, StoreBackupData,
} from "@/types/contracts";
import type { SetupFormValues, SetupDraftProgress } from "@/features/setup/types";
import type { StoreMetadataSummary } from "@/features/dashboard/types";

export interface SetupMetadataResult {
  setupSteps: SetupStep[]; currencies: Currency[]; countries: Country[];
  paymentMethods: PaymentMethod[]; industryTemplates: IndustryTemplate[];
  stockLocations: StockLocation[]; keyboardShortcuts: KeyboardShortcut[];
  backupConfig: BackupConfiguration | null;
}

function setInitializedCookie(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  cookieStore.set("store_initialized", "true", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365 * 10,
  });
}

export async function checkSetupStatus(): Promise<{ isInitialized: boolean }> {
  try {
    const cookieStore = await cookies();
    const isInitCookie = cookieStore.get("store_initialized")?.value === "true";
    const hasSession = Boolean(cookieStore.get("shop_session")?.value);

    const res = await apiClient.graphql<{ setupStatus: { isInitialized: boolean } }>(
      `query SetupStatus { setupStatus { isInitialized } }`,
      undefined,
      { silent: true }
    );
    if (res.success && res.data?.setupStatus) {
      return res.data.setupStatus;
    }

    if (isInitCookie || hasSession) return { isInitialized: true };
    return { isInitialized: false };
  } catch {
    const cookieStore = await cookies();
    if (cookieStore.get("store_initialized")?.value === "true" || cookieStore.get("shop_session")?.value) {
      return { isInitialized: true };
    }
    return { isInitialized: false };
  }
}

export async function fetchSetupMetadata(): Promise<SetupMetadataResult> {
  const fallback: SetupMetadataResult = {
    setupSteps: [], currencies: [], countries: [], paymentMethods: [],
    industryTemplates: [], stockLocations: [], keyboardShortcuts: [], backupConfig: null,
  };

  try {
    const res = await apiClient.graphql<{ setupMetadata: SetupMetadataResult }>(
      `query SetupMetadata { setupMetadata }`,
      undefined,
      { silent: true }
    );
    return res.success && res.data?.setupMetadata ? res.data.setupMetadata : fallback;
  } catch (error) {
    handleServerError(error, "Failed to load database setup metadata");
    return fallback;
  }
}

export async function fetchSetupDraftAction(): Promise<SetupDraftProgress | null> {
  try {
    const res = await apiClient.graphql<{ setupDraft: SetupDraftProgress | null }>(
      `query SetupDraft { setupDraft }`,
      undefined,
      { silent: true }
    );
    return res.success && res.data?.setupDraft ? res.data.setupDraft : null;
  } catch {
    return null;
  }
}

export async function saveSetupDraftAction(payload: {
  draftKey?: string; currentStep: number; gatewayMode?: string;
  formData: Record<string, unknown>; completedSteps?: number[];
}) {
  try {
    const res = await apiClient.graphql(
      `mutation SaveSetupDraft($input: JSON!) { saveSetupDraft(input: $input) { success } }`,
      { input: payload },
      { silent: true }
    );
    return res.success;
  } catch {
    return false;
  }
}

export async function discardSetupDraftAction() {
  try {
    const res = await apiClient.graphql(
      `mutation ClearSetupDraft { clearSetupDraft { success } }`,
      undefined,
      { silent: true }
    );
    return res.success;
  } catch {
    return false;
  }
}

export async function submitFirstTimeSetup(
  payload: SetupFormValues
): Promise<ServerActionResult<{ store: unknown; owner: { id: string; name: string; email: string; role: string } }>> {
  try {
    if (!payload.storeName?.trim()) return { success: false, error: "Store Name is required." };
    if (!payload.ownerEmail?.trim()) return { success: false, error: "Store Owner Email is required." };

    const res = await apiClient.graphql<{
      completeSetup: { store: unknown; owner: { id: string; name: string; email: string; role: string } };
    }>(
      `mutation CompleteSetup($input: JSON!) { completeSetup(input: $input) }`,
      { input: payload },
      { silent: true }
    );

    if (!res.success || !res.data?.completeSetup) {
      return { success: false, error: !res.success ? res.error : "Failed to initialize store" };
    }
    const completeData = res.data.completeSetup;

    const cookieStore = await cookies();
    setInitializedCookie(cookieStore);
    cookieStore.set("shop_session", JSON.stringify(completeData.owner), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    revalidatePath("/");
    revalidatePath("/setup");
    return { success: true, data: completeData };
  } catch (error) {
    return handleServerError(error, "Failed to complete first-time setup");
  }
}

export async function importStoreBackup(
  payload: StoreBackupData
): Promise<ServerActionResult<{ success: boolean; storeName: string }>> {
  try {
    if (!payload.store?.storeName?.trim()) {
      return { success: false, error: "Backup file is missing a valid storeName." };
    }

    const res = await apiClient.graphql<{ restoreSetupBackup: { success: boolean; storeName: string } }>(
      `mutation RestoreSetupBackup($input: JSON!) { restoreSetupBackup(input: $input) }`,
      { input: payload },
      { silent: true }
    );

    if (!res.success || !res.data?.restoreSetupBackup) {
      return { success: false, error: !res.success ? res.error : "Failed to restore backup" };
    }

    revalidatePath("/");
    revalidatePath("/setup");
    return { success: true, data: res.data.restoreSetupBackup };
  } catch (error) {
    return handleServerError(error, "Failed to restore database from backup file");
  }
}

export async function getStoreConfig(): Promise<StoreMetadataSummary | null> {
  try {
    const res = await apiClient.graphql<{ setupConfig: StoreMetadataSummary | null }>(
      `query SetupConfig { setupConfig }`,
      undefined,
      { silent: true }
    );
    return res.success && res.data?.setupConfig ? res.data.setupConfig : null;
  } catch {
    return null;
  }
}
