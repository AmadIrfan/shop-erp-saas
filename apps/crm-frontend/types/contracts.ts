export type SymbolPlacement = "PREFIX" | "SUFFIX";

export interface Currency {
  id?: string;
  code: string;
  name: string;
  symbol: string;
  symbolPlacement: SymbolPlacement;
  decimalPlaces: number;
  isDefault?: boolean;
  isEnabled?: boolean;
}

export interface Country {
  id?: string;
  isoCode: string;
  name: string;
  phoneCode: string;
  defaultCurrencyCode?: string;
}

export interface PaymentMethod {
  id?: string;
  code: string;
  displayName: string;
  icon?: string;
  isEnabled?: boolean;
  allowsChange?: boolean;
  requiresReference?: boolean;
}

export interface IndustryTemplate {
  id?: string;
  code: string;
  name: string;
  icon?: string;
  description?: string;
  starterCategories?: unknown;
}

export interface StockLocation {
  id?: string;
  code: string;
  name: string;
  type: string;
  isDefault: boolean;
  description?: string | null;
}

export interface KeyboardShortcut {
  id?: string;
  actionCode: string;
  actionName: string;
  keyCombination: string;
  category: string;
  isEnabled: boolean;
}

export interface BackupConfiguration {
  id?: string;
  destination: string;
  destinationPath?: string | null;
  frequency: string;
  backupTime: string;
  retentionDays: number;
  includeLedgers: boolean;
  includeSalesHistory: boolean;
  isAutoEnabled: boolean;
}

export interface SetupStep {
  id?: string;
  stepNumber: number;
  stepKey: string;
  title: string;
  subtitle?: string | null;
  shortDescription?: string | null;
  icon?: string | null;
  iconName?: string | null;
  isActive?: boolean;
}

export interface StoreBackupData {
  version?: string;
  exportedAt?: string;
  store: {
    storeName: string;
    appName?: string;
    branchCode?: string;
    industryType?: string;
    currencyCode?: string;
    currencySymbol?: string;
    taxRegistrationNumber?: string;
    phone?: string;
    email?: string;
    address?: string;
    receiptHeader?: string;
    receiptFooter?: string;
    [key: string]: unknown;
  };
  owner?: {
    name: string;
    email: string;
    pinCode?: string;
    [key: string]: unknown;
  };
  register?: {
    registerCode?: string;
    name?: string;
    [key: string]: unknown;
  };
  products?: unknown[];
  customers?: unknown[];
  categories?: unknown[];
  taxRules?: unknown[];
  taxRule?: unknown;
  stockLocations?: unknown[];
  keyboardShortcuts?: unknown[];
  backupConfig?: unknown;
}
