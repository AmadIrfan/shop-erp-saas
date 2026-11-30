import { Injectable } from "@nestjs/common";
import {
  getUserDashboardPreferences,
  saveUserDashboardPreferences,
  getDatabaseKeyboardShortcuts,
  updateDatabaseKeyboardShortcut,
  resetDatabaseKeyboardShortcuts,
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
}
