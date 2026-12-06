import { Injectable } from "@nestjs/common";
import {
  getUserDashboardPreferences,
  saveUserDashboardPreferences,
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
  async getDashboardTileIds(userId?: string) {
    return await getUserDashboardPreferences(userId);
  }

  async saveDashboardTileIds(tileIds: string[], userId?: string) {
    return await saveUserDashboardPreferences(tileIds, userId);
  }

  async getShortcuts(storeId?: string) {
    return await getDatabaseKeyboardShortcuts(storeId);
  }

  async updateShortcut(
    id: string,
    updates: { keyCombination?: string; isEnabled?: boolean }
  ) {
    return await updateDatabaseKeyboardShortcut(id, updates);
  }

  async resetShortcuts(storeId?: string) {
    return await resetDatabaseKeyboardShortcuts(storeId);
  }

  async getTaxRules() { return await getAllTaxRules(); }
  async saveTax(input: Parameters<typeof saveTaxRule>[0]) { return await saveTaxRule(input); }
  async deleteTax(id: string, actor?: { id?: string; name?: string; role?: string }) { return await deleteTaxRule(id, actor); }
  async getCurrencies() { return await getAllCurrencies(); }
  async updateCurrency(input: Parameters<typeof updateCurrencyConfig>[0]) { return await updateCurrencyConfig(input); }
  async getPaymentMethods() { return await getAllPaymentMethods(); }
  async savePayment(input: Parameters<typeof savePaymentMethod>[0]) { return await savePaymentMethod(input); }
  async togglePayment(id: string, isEnabled: boolean, actor?: { id?: string; name?: string; role?: string }) { return await togglePaymentMethod(id, isEnabled, actor); }
}
