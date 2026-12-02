import { Injectable } from "@nestjs/common";
import {
  isStoreInitialized,
  getActiveStoreSettings,
  initializeStore,
  updateStoreBillingRules,
  restoreStoreFromBackup,
  getDatabaseCurrencies,
  getDatabaseCountries,
  getDatabasePaymentMethods,
  getDatabaseIndustryTemplates,
  getDatabaseStockLocations,
  getDatabaseKeyboardShortcuts,
  getDatabaseBackupConfiguration,
  getDatabaseSetupSteps,
  getDatabaseSetupProgress,
  saveDatabaseSetupProgress,
  clearDatabaseSetupProgress,
  type SetupPayload,
  type StoreBackupData,
  type SaveSetupProgressPayload,
} from "@/database";

@Injectable()
export class SetupService {
  async getStatus() {
    const initialized = await isStoreInitialized();
    return { isInitialized: initialized };
  }

  async getMetadata() {
    const [
      steps,
      currencies,
      countries,
      paymentMethods,
      industryTemplates,
      stockLocations,
      keyboardShortcuts,
      backupConfig,
    ] = await Promise.all([
      getDatabaseSetupSteps(),
      getDatabaseCurrencies(),
      getDatabaseCountries(),
      getDatabasePaymentMethods(),
      getDatabaseIndustryTemplates(),
      getDatabaseStockLocations(),
      getDatabaseKeyboardShortcuts(),
      getDatabaseBackupConfiguration(),
    ]);

    return {
      setupSteps: steps,
      currencies,
      countries,
      paymentMethods,
      industryTemplates,
      stockLocations,
      keyboardShortcuts,
      backupConfig,
    };
  }

  async getDraft(draftKey = "default_setup_draft") {
    return await getDatabaseSetupProgress(draftKey);
  }

  async saveDraft(payload: SaveSetupProgressPayload) {
    return await saveDatabaseSetupProgress(payload);
  }

  async clearDraft(draftKey = "default_setup_draft") {
    return await clearDatabaseSetupProgress(draftKey, false);
  }

  async completeSetup(payload: SetupPayload) {
    if (!payload.storeName?.trim()) {
      throw new Error("Store Name is required.");
    }
    if (!payload.ownerEmail?.trim()) {
      throw new Error("Store Owner Email is required.");
    }

    const result = await initializeStore(payload);
    await clearDatabaseSetupProgress("default_setup_draft", true);
    return result;
  }

  async restoreBackup(payload: StoreBackupData) {
    if (!payload.store?.storeName?.trim()) {
      throw new Error("Backup file is missing a valid storeName.");
    }
    const res = await restoreStoreFromBackup(payload);
    await clearDatabaseSetupProgress("default_setup_draft", true);
    return { success: true, storeName: res.store.storeName };
  }

  async getConfig() {
    return await getActiveStoreSettings();
  }

  async updateBillingRules(input: {
    invoiceNumberFormat: "SERIAL" | "DATE_BASED";
    customerUniquenessRule: "PHONE_OR_CNIC" | "CNIC_REQUIRED" | "PHONE_REQUIRED";
    defaultCountryCode?: string;
  }) {
    return await updateStoreBillingRules(input);
  }
}

