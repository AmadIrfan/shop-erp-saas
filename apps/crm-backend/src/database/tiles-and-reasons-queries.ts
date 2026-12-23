import { db } from "./index";
import {
  dashboardTiles,
  auditReasons,
  type DashboardTile,
  type AuditReason,
} from "./schema";
import { eq, and, asc } from "drizzle-orm";
import { INITIAL_TILES, INITIAL_AUDIT_REASONS } from "./tiles-and-reasons-migration";

/**
 * Loads dashboard metro tiles from database with fallback presets.
 */
export async function getDatabaseDashboardTiles(): Promise<DashboardTile[]> {
  try {
    const records = await db
      .select()
      .from(dashboardTiles)
      .where(eq(dashboardTiles.isActive, true))
      .orderBy(asc(dashboardTiles.displayOrder));
    if (records && records.length > 0) return records;
    return INITIAL_TILES as unknown as DashboardTile[];
  } catch {
    return INITIAL_TILES as unknown as DashboardTile[];
  }
}

/**
 * Loads audit and adjustment reasons from database with optional category filtering.
 */
export async function getDatabaseAuditReasons(category?: string): Promise<AuditReason[]> {
  try {
    const query = category
      ? db
          .select()
          .from(auditReasons)
          .where(and(eq(auditReasons.isActive, true), eq(auditReasons.category, category)))
          .orderBy(asc(auditReasons.displayOrder))
      : db
          .select()
          .from(auditReasons)
          .where(eq(auditReasons.isActive, true))
          .orderBy(asc(auditReasons.displayOrder));
    const records = await query;
    if (records && records.length > 0) return records;
    const fallback = category
      ? INITIAL_AUDIT_REASONS.filter((r) => r.category === category)
      : INITIAL_AUDIT_REASONS;
    return fallback as unknown as AuditReason[];
  } catch {
    const fallback = category
      ? INITIAL_AUDIT_REASONS.filter((r) => r.category === category)
      : INITIAL_AUDIT_REASONS;
    return fallback as unknown as AuditReason[];
  }
}

export async function updateDashboardTileSize(
  tileCode: string,
  colSpan: number,
  rowSpan: number
): Promise<DashboardTile | null> {
  const cols = Math.max(1, Math.min(6, Math.round(colSpan)));
  const rows = Math.max(1, Math.min(6, Math.round(rowSpan)));
  const [updated] = await db
    .update(dashboardTiles)
    .set({
      colSpan: cols,
      rowSpan: rows,
      size: `${cols}x${rows}`,
      updatedAt: new Date(),
    })
    .where(eq(dashboardTiles.tileCode, tileCode))
    .returning();
  return updated || null;
}

