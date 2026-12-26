import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { userPreferences } from "./schema/preferences";
import { eq, and } from "drizzle-orm";

const DASHBOARD_TILES_KEY = "dashboard_tiles";
const COMPLETED_TOURS_KEY = "completed_tours";

export async function getUserPreferenceList(
  preferenceKey: string,
  userId?: string
): Promise<string[] | null> {
  try {
    await ensureDatabaseAndTablesExist();
    const conditions = userId
      ? and(eq(userPreferences.userId, userId), eq(userPreferences.preferenceKey, preferenceKey))
      : eq(userPreferences.preferenceKey, preferenceKey);
    const records = await db.select().from(userPreferences).where(conditions).limit(1);
    if (records.length > 0 && Array.isArray(records[0].pinnedTileIds)) {
      return records[0].pinnedTileIds;
    }
    return null;
  } catch (error) {
    console.error(`getUserPreferenceList(${preferenceKey}) error:`, error);
    return null;
  }
}

export async function saveUserPreferenceList(
  preferenceKey: string,
  values: string[],
  userId?: string
): Promise<boolean> {
  try {
    const existing = await getUserPreferenceList(preferenceKey, userId);
    if (existing !== null) {
      const conditions = userId
        ? and(eq(userPreferences.userId, userId), eq(userPreferences.preferenceKey, preferenceKey))
        : eq(userPreferences.preferenceKey, preferenceKey);
      await db.update(userPreferences).set({ pinnedTileIds: values, updatedAt: new Date() }).where(conditions);
    } else {
      await db.insert(userPreferences).values({
        userId: userId || null,
        preferenceKey,
        pinnedTileIds: values,
      });
    }
    return true;
  } catch (error) {
    console.error(`saveUserPreferenceList(${preferenceKey}) error:`, error);
    return false;
  }
}

export async function getUserDashboardPreferences(userId?: string): Promise<string[] | null> {
  return await getUserPreferenceList(DASHBOARD_TILES_KEY, userId);
}

export async function saveUserDashboardPreferences(tileIds: string[], userId?: string): Promise<boolean> {
  return await saveUserPreferenceList(DASHBOARD_TILES_KEY, tileIds, userId);
}

export async function getUserCompletedTours(userId?: string): Promise<string[]> {
  return (await getUserPreferenceList(COMPLETED_TOURS_KEY, userId)) || [];
}

export async function markUserTourCompleted(tourId: string, userId?: string): Promise<string[]> {
  const current = await getUserCompletedTours(userId);
  if (current.includes(tourId)) return current;
  const next = [...current, tourId];
  await saveUserPreferenceList(COMPLETED_TOURS_KEY, next, userId);
  return next;
}

export async function resetUserTours(userId?: string): Promise<boolean> {
  return await saveUserPreferenceList(COMPLETED_TOURS_KEY, [], userId);
}
