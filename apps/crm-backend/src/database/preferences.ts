import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { userPreferences } from "./schema/preferences";
import { eq, and } from "drizzle-orm";

const DASHBOARD_TILES_KEY = "dashboard_tiles";

/**
 * Loads user-customized dashboard tile preferences from the database.
 */
export async function getUserDashboardPreferences(
  userId?: string
): Promise<string[] | null> {
  try {
    await ensureDatabaseAndTablesExist();
    const conditions = userId
      ? and(
          eq(userPreferences.userId, userId),
          eq(userPreferences.preferenceKey, DASHBOARD_TILES_KEY)
        )
      : eq(userPreferences.preferenceKey, DASHBOARD_TILES_KEY);

    const records = await db
      .select()
      .from(userPreferences)
      .where(conditions)
      .limit(1);

    if (records.length > 0 && Array.isArray(records[0].pinnedTileIds)) {
      return records[0].pinnedTileIds;
    }

    return null;
  } catch (error) {
    console.error("getUserDashboardPreferences error:", error);
    return null;
  }
}

/**
 * Saves user-customized dashboard tile preferences into the database.
 */
export async function saveUserDashboardPreferences(
  tileIds: string[],
  userId?: string
): Promise<boolean> {
  try {
    const existing = await getUserDashboardPreferences(userId);

    if (existing !== null) {
      const conditions = userId
        ? and(
            eq(userPreferences.userId, userId),
            eq(userPreferences.preferenceKey, DASHBOARD_TILES_KEY)
          )
        : eq(userPreferences.preferenceKey, DASHBOARD_TILES_KEY);

      await db
        .update(userPreferences)
        .set({
          pinnedTileIds: tileIds,
          updatedAt: new Date(),
        })
        .where(conditions);
    } else {
      await db.insert(userPreferences).values({
        userId: userId || undefined,
        preferenceKey: DASHBOARD_TILES_KEY,
        pinnedTileIds: tileIds,
        updatedAt: new Date(),
      });
    }

    return true;
  } catch (error) {
    console.error("saveUserDashboardPreferences error:", error);
    return false;
  }
}

