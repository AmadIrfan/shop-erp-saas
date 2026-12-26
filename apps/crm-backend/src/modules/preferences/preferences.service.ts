import { Injectable } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import {
  getUserDashboardPreferences,
  saveUserDashboardPreferences,
  getUserCompletedTours,
  markUserTourCompleted,
  resetUserTours,
  getDatabaseKeyboardShortcuts,
  updateDatabaseKeyboardShortcut,
  resetDatabaseKeyboardShortcuts,
  getAllTaxRules,
  saveTaxRule,
  deleteTaxRule,
  getAllCurrencies,
  updateCurrencyConfig,
  getAllPaymentMethods,
  savePaymentMethod,
  togglePaymentMethod,
} from "@/database";

@Injectable()
export class PreferencesService {
  constructor(private readonly cache: RedisCacheService) {}

  async getDashboardTileIds(userId?: string) {
    return await getUserDashboardPreferences(userId);
  }

  async saveDashboardTileIds(tileIds: string[], userId?: string) {
    const success = await saveUserDashboardPreferences(tileIds, userId);
    return { success };
  }

  async getCompletedTours(userId?: string) {
    return await getUserCompletedTours(userId);
  }

  async markTourCompleted(tourId: string, userId?: string) {
    return await markUserTourCompleted(tourId, userId);
  }

  async resetAllTours(userId?: string) {
    const success = await resetUserTours(userId);
    return { success };
  }

  async getShortcuts(storeId?: string) {
    const rows = await getDatabaseKeyboardShortcuts(storeId);
    return rows.map((r) => ({ ...r, label: r.actionName }));
  }

  async updateShortcut(
    id: string,
    updates: { keyCombination?: string; isEnabled?: boolean }
  ) {
    const updated = await updateDatabaseKeyboardShortcut(id, updates);
    return updated ? { ...updated, label: updated.actionName } : null;
  }

  async resetShortcuts(storeId?: string) {
    const rows = await resetDatabaseKeyboardShortcuts(storeId);
    return rows.map((r) => ({ ...r, label: r.actionName }));
  }

  async getTaxRules() { return await getAllTaxRules(); }
  async saveTax(input: Parameters<typeof saveTaxRule>[0]) {
    const res = await saveTaxRule(input);
    await this.cache.invalidatePrefix("pos:");
    return res;
  }
  async deleteTax(id: string, actor?: { id?: string; name?: string; role?: string }) {
    const res = await deleteTaxRule(id, actor);
    await this.cache.invalidatePrefix("pos:");
    return res;
  }
  async getCurrencies() { return await getAllCurrencies(); }
  async updateCurrency(input: Parameters<typeof updateCurrencyConfig>[0]) {
    const res = await updateCurrencyConfig(input);
    await this.cache.invalidatePrefix("pos:");
    return res;
  }
  async getPaymentMethods() { return await getAllPaymentMethods(); }
  async savePayment(input: Parameters<typeof savePaymentMethod>[0]) {
    const res = await savePaymentMethod(input);
    await this.cache.invalidatePrefix("pos:");
    return res;
  }
  async togglePayment(id: string, isEnabled: boolean, actor?: { id?: string; name?: string; role?: string }) {
    const res = await togglePaymentMethod(id, isEnabled, actor);
    await this.cache.invalidatePrefix("pos:");
    return res;
  }
}
