import { db } from "./index";
import { setupSteps, setupProgress, type SetupStep, type SetupProgress } from "./schema/steps";
import { eq, and, asc, desc } from "drizzle-orm";
import { INITIAL_SETUP_STEPS } from "./seeds";

/**
 * Loads all active setup steps ordered by sequence number.
 */
export async function getDatabaseSetupSteps(): Promise<SetupStep[]> {
  try {
    const records = await db
      .select()
      .from(setupSteps)
      .where(eq(setupSteps.isActive, true))
      .orderBy(asc(setupSteps.stepNumber));

    if (records && records.length > 0) return records;
    return INITIAL_SETUP_STEPS as unknown as SetupStep[];
  } catch {
    return INITIAL_SETUP_STEPS as unknown as SetupStep[];
  }
}

/**
 * Retrieves the latest uncompleted setup draft for crash resume.
 */
export async function getDatabaseSetupProgress(
  draftKey = "default_setup_draft"
): Promise<SetupProgress | null> {
  try {
    const records = await db
      .select()
      .from(setupProgress)
      .where(
        and(
          eq(setupProgress.draftKey, draftKey),
          eq(setupProgress.isCompleted, false),
          eq(setupProgress.isActive, true)
        )
      )
      .orderBy(desc(setupProgress.lastSavedAt))
      .limit(1);

    return records && records.length > 0 ? records[0] : null;
  } catch {
    return null;
  }
}

export interface SaveSetupProgressPayload {
  draftKey?: string;
  currentStep: number;
  gatewayMode?: string;
  formData: Record<string, unknown>;
  completedSteps?: number[];
}

/**
 * Upserts the user's current setup progress draft.
 */
export async function saveDatabaseSetupProgress(
  payload: SaveSetupProgressPayload
): Promise<boolean> {
  try {
    const draftKey = payload.draftKey || "default_setup_draft";
    const existing = await getDatabaseSetupProgress(draftKey);

    if (existing) {
      await db
        .update(setupProgress)
        .set({
          currentStep: payload.currentStep,
          gatewayMode: payload.gatewayMode || existing.gatewayMode,
          formData: {
            ...((existing.formData as Record<string, unknown>) || {}),
            ...payload.formData,
          },
          completedSteps: payload.completedSteps || existing.completedSteps,
          lastSavedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(setupProgress.id, existing.id));
    } else {
      await db.insert(setupProgress).values({
        draftKey,
        currentStep: payload.currentStep,
        gatewayMode: payload.gatewayMode || "fresh",
        formData: payload.formData,
        completedSteps: payload.completedSteps || [],
        isCompleted: false,
        isActive: true,
        lastSavedAt: new Date(),
      });
    }
    return true;
  } catch (err) {
    console.error("saveDatabaseSetupProgress error:", err);
    return false;
  }
}

/**
 * Marks the setup progress draft as completed or discarded.
 */
export async function clearDatabaseSetupProgress(
  draftKey = "default_setup_draft",
  isCompleted = false
): Promise<boolean> {
  try {
    await db
      .update(setupProgress)
      .set({
        isCompleted,
        isActive: false,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(setupProgress.draftKey, draftKey),
          eq(setupProgress.isActive, true)
        )
      );
    return true;
  } catch {
    return false;
  }
}

