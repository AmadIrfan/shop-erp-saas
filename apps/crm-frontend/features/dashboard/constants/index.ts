import type {
  DashboardComponentState,
  DashboardKpiMetrics,
  MetroTileColor,
} from "../types";
import { METRO_DASHBOARD_TILES } from "./tiles";

export * from "./tiles";

export const DEFAULT_MINIMAL_TILE_IDS: string[] = ["pos_terminal", "today_sales"];

export const TILE_SIZE_OPTIONS = [
  { value: "1x1", label: "1×1 (Standard)" },
  { value: "2x1", label: "2×1 (Wide)" },
  { value: "1x2", label: "1×2 (Tall)" },
  { value: "2x2", label: "2×2 (Medium)" },
  { value: "3x2", label: "3×2 (Large)" },
  { value: "4x2", label: "4×2 (Banner)" },
  { value: "4x4", label: "4×4 (Hero)" },
];

export const INITIAL_DASHBOARD_METRICS: DashboardKpiMetrics = {
  totalProducts: 0,
  lowStockCount: 0,
  totalCategories: 0,
  todayOrdersCount: 0,
  todayRevenue: "0.00",
  totalCustomers: 0,
  totalKhataBalance: "0.00",
  godownCount: 4,
  activeHotkeysCount: 6,
  isPrinterConnected: true,
  isBackupConfigured: true,
  unreadMessagesCount: 0,
};

export const INITIAL_DASHBOARD_STATE: DashboardComponentState = {
  isLoading: true,
  session: null,
  store: null,
  metrics: INITIAL_DASHBOARD_METRICS,
  searchFilter: "",
  configuredTileIds: DEFAULT_MINIMAL_TILE_IDS,
  pendingTileIds: DEFAULT_MINIMAL_TILE_IDS,
  allTiles: METRO_DASHBOARD_TILES,
  isConfigureDialogOpen: false,
  isSavingTiles: false,
  isTrashOpen: false,
};

export const METRO_COLOR_CLASSES: Record<MetroTileColor, string> = {
  blue: "bg-blue-600 hover:bg-blue-500 text-white border-blue-400/30",
  emerald: "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400/30",
  amber: "bg-amber-600 hover:bg-amber-500 text-white border-amber-400/30",
  orange: "bg-orange-600 hover:bg-orange-500 text-white border-orange-400/30",
  violet: "bg-purple-700 hover:bg-purple-600 text-white border-purple-400/30",
  crimson: "bg-rose-700 hover:bg-rose-600 text-white border-rose-400/30",
  teal: "bg-teal-600 hover:bg-teal-500 text-white border-teal-400/30",
  indigo: "bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400/30",
  cyan: "bg-cyan-700 hover:bg-cyan-600 text-white border-cyan-400/30",
  fuchsia: "bg-fuchsia-700 hover:bg-fuchsia-600 text-white border-fuchsia-400/30",
  slate: "bg-slate-700 hover:bg-slate-600 text-white border-slate-400/30",
};

export const SIDEBAR_NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: "dashboard", exact: true },
  { href: "/products", label: "Products", icon: "inventory_2" },
  { href: "/categories", label: "Categories", icon: "category" },
  { href: "/categories?view=activities", label: "Activity Trail", icon: "history" },
  { href: "/categories?status=TRASH", label: "Trash & Undo", icon: "delete" },
];

export const DASHBOARD_LABELS = {
  SEARCH_PLACEHOLDER: "Quick search apps, products, or commands (Ctrl+K)...",
  SIGN_OUT_BTN: "Sign Out",
  LAUNCH_POS_BTN: "Launch POS [F1]",
  CONNECTED_STATUS: "Connected",
  CONFIGURED_STATUS: "Configured",
  ADD_TILE_TITLE: "Configure Grid",
  ADD_TILE_SUBTITLE: "Pin & arrange widgets",
  DIALOG_TITLE: "Customize Dashboard Tiles",
  DIALOG_SUBTITLE: "Select the widgets you want visible on your cashier & shop dashboard.",
  SAVE_TILES_BTN: "Save Configuration",
  RESET_TILES_BTN: "Reset to Minimal",
  SELECT_ALL_BTN: "Pin All Tiles",
};
