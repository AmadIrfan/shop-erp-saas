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
    const success = await saveUserDashboardPreferences(tileIds, userId);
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
  async saveTax(input: Parameters<typeof saveTaxRule>[0]) { return await saveTaxRule(input); }
  async deleteTax(id: string, actor?: { id?: string; name?: string; role?: string }) { return await deleteTaxRule(id, actor); }
  async getCurrencies() { return await getAllCurrencies(); }
  async updateCurrency(input: Parameters<typeof updateCurrencyConfig>[0]) { return await updateCurrencyConfig(input); }
  async getPaymentMethods() { return await getAllPaymentMethods(); }
  async savePayment(input: Parameters<typeof savePaymentMethod>[0]) { return await savePaymentMethod(input); }
  async togglePayment(id: string, isEnabled: boolean, actor?: { id?: string; name?: string; role?: string }) { return await togglePaymentMethod(id, isEnabled, actor); }
}
