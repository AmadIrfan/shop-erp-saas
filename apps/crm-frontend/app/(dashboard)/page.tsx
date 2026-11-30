import { StoreDashboardView } from "@/features/dashboard";
import { fetchDashboardPreferencesAction } from "@/features/dashboard/actions";
import { DEFAULT_MINIMAL_TILE_IDS } from "@/features/dashboard/constants";

export default async function DashboardHomePage() {
  const prefsRes = await fetchDashboardPreferencesAction();
  const initialTileIds =
    prefsRes.success && prefsRes.data && prefsRes.data.length > 0
      ? prefsRes.data
      : DEFAULT_MINIMAL_TILE_IDS;

  return <StoreDashboardView initialTileIds={initialTileIds} />;
}

