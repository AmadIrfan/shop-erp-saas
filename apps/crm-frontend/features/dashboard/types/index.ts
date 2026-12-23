import type { AuthUserSession } from "@/features/auth/types";

export type MetroTileSize = string;

export type MetroTileColor =
  | "blue"
  | "emerald"
  | "amber"
  | "orange"
  | "violet"
  | "crimson"
  | "teal"
  | "indigo"
  | "cyan"
  | "fuchsia"
  | "slate";

export interface DashboardKpiMetrics {
  totalProducts: number;
  lowStockCount: number;
  totalCategories: number;
  todayOrdersCount: number;
  todayRevenue: string;
  totalCustomers: number;
  totalKhataBalance: string;
  godownCount: number;
  activeHotkeysCount: number;
  isPrinterConnected: boolean;
  isBackupConfigured: boolean;
  unreadMessagesCount: number;
}

export interface DashboardTileConfig {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: MetroTileColor;
  size: MetroTileSize;
  colSpan?: number;
  rowSpan?: number;
  route: string;
  hotkey?: string;
  metricKey?: keyof DashboardKpiMetrics;
  badgeType?: "counter" | "status" | "currency";
}

export interface StoreMetadataSummary {
  storeName: string;
  appName: string;
  branchCode: string;
  industryType: string;
  currencyCode: string;
  currencySymbol: string;
  phone?: string | null;
  email?: string | null;
  taxRegistrationNumber?: string | null;
  invoiceNumberFormat?: string | null;
  customerUniquenessRule?: string | null;
  defaultCountryCode?: string | null;
  receiptHeader?: string | null;
  receiptFooter?: string | null;
  defaultPrintFormat?: string | null;
  invoiceCodeType?: string | null;
  printCopies?: number | null;
  showStorePhone?: boolean | null;
  showTaxNumber?: boolean | null;
  showCashierName?: boolean | null;
  showInvoiceNotes?: boolean | null;
  autoPrintReceipt?: boolean | null;
  barcodePrefix?: string | null;
  barcodeSuffix?: string | null;
  thermalPrinterName?: string | null;
  thermalPaperWidth?: string | null;
  a4PrinterName?: string | null;
  smsGatewayUrl?: string | null;
}

export interface DashboardComponentState {
  isLoading: boolean;
  session: AuthUserSession | null;
  store: StoreMetadataSummary | null;
  metrics: DashboardKpiMetrics;
  searchFilter: string;
  configuredTileIds: string[];
  pendingTileIds: string[];
  allTiles: DashboardTileConfig[];
  isConfigureDialogOpen: boolean;
  isSavingTiles: boolean;
  isTrashOpen: boolean;
}
