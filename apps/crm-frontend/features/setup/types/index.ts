import type {
  Currency,
  Country,
  PaymentMethod,
  IndustryTemplate,
  StockLocation,
  KeyboardShortcut,
  BackupConfiguration,
  SetupStep,
  StoreBackupData,
} from "@/types/contracts";

export type SymbolPlacement = "PREFIX" | "SUFFIX";

export interface StockLocationItem {
  code: string;
  name: string;
  type: string;
  isDefault: boolean;
  description?: string;
}

export interface KeyboardShortcutItem {
  actionCode: string;
  actionName: string;
  keyCombination: string;
  category: string;
  isEnabled: boolean;
}

export interface SetupFormValues {
  // Step 1: Industry & Region Profile
  storeName: string;
  storeLocation?: string;
  storeLogoPath?: string;
  appName: string;
  appIcon: string;
  branchCode: string;
  industryType: string;
  customIndustryName?: string;
  customIndustryDescription?: string;
  countryCode: string;
  phone: string;
  email: string;
  address: string;
  taxRegistrationNumber: string;

  // Step 2: Stock Locations (Shelves & Godowns)
  stockLocations: StockLocationItem[];

  // Step 3: Currency & Region
  currencyCode: string;
  currencySymbol: string;
  symbolPlacement: SymbolPlacement;
  decimalPlaces: number;

  // Step 4: Tax & Thermal Receipt
  taxName: string;
  taxRate: string;
  taxInclusive: boolean;
  receiptHeader: string;
  receiptFooter: string;
  receiptPaperWidth: "84mm" | "80mm" | "58mm";
  showTaxNumberOnReceipt: boolean;
  showContactOnReceipt: boolean;

  // Step 5: POS Keyboard Shortcuts
  keyboardShortcuts: KeyboardShortcutItem[];

  // Step 5: Admin & Security
  ownerName: string;
  ownerEmail: string;
  ownerPassword: string;
  ownerPin: string;
  registerCode: string;
  registerName: string;
  enabledPaymentMethodCodes: string[];

  // Step 7: Automated Backup Protection
  backupDestination: string;
  destinationPath: string;
  backupFrequency: string;
  backupTime: string;
  backupRetentionDays: number;
  backupIncludeLedgers: boolean;
  thermalPrinterName?: string;
  a4PrinterName?: string;
  loadSampleProducts?: boolean;
  cloudVaultEnabled?: boolean;
  cloudSupabaseUrl?: string;
  cloudSupabaseAnonKey?: string;
  cloudSupabaseBucket?: string;
  cloudEmail?: string;
  cloudPassword?: string;
  cloudAuthMode?: "SIGNIN" | "SIGNUP";
  cloudConnectedEmail?: string;
  backupIncludeSalesHistory: boolean;
  isAutoBackupEnabled: boolean;
}

export interface SetupStepProps {
  values: SetupFormValues;
  setFieldValue: <K extends keyof SetupFormValues>(
    field: K,
    value: SetupFormValues[K],
    shouldValidate?: boolean
  ) => void;
  dbCurrencies: Currency[];
  dbCountries: Country[];
  dbPaymentMethods: PaymentMethod[];
  dbIndustryTemplates: IndustryTemplate[];
  dbStockLocations?: StockLocation[];
  dbKeyboardShortcuts?: KeyboardShortcut[];
  dbBackupConfig?: BackupConfiguration | null;
  dbSetupSteps?: SetupStep[];
}

export interface SetupDraftProgress {
  id: string;
  currentStep: number;
  gatewayMode: string;
  formData: SetupFormValues;
  completedSteps: number[];
  lastSavedAt: Date | string;
  isCompleted?: boolean;
}

export interface StepProgressProps {
  currentStep: number | "gateway" | "backup";
  onSelectStep: (step: number | "gateway" | "backup") => void;
  setupSteps?: SetupStep[];
}

export interface SetupWizardState {
  currentStep: number | "gateway" | "backup";
  activeDraft: SetupDraftProgress | null;
  isAutoSaving: boolean;
  lastSavedTime: string | null;
}

export interface BackupRestoreState {
  isRestoring: boolean;
  selectedBackup: StoreBackupData | null;
  error: string | null;
}
