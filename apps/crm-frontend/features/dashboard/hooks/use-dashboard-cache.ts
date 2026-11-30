"use client";

import { DEFAULT_MINIMAL_TILE_IDS } from "../constants";

const DASHBOARD_CACHE_KEY = "shop_dashboard_configured_tiles";

export const dashboardCache = {
  get(): string[] {
    if (typeof window === "undefined") return DEFAULT_MINIMAL_TILE_IDS;
    try {
      const cached = localStorage.getItem(DASHBOARD_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed as string[];
        }
      }
    } catch {
      // Fallback on storage read error
    }
    return DEFAULT_MINIMAL_TILE_IDS;
  },

  set(tileIds: string[]): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(DASHBOARD_CACHE_KEY, JSON.stringify(tileIds));
    } catch {
      // Ignore storage write error
    }
  },

  clear(): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(DASHBOARD_CACHE_KEY);
    } catch {
      // Ignore storage clear error
    }
  },
};

