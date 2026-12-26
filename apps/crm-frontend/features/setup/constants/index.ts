import type { SetupFormValues } from "../types";

export const INITIAL_SETUP_VALUES: SetupFormValues = {
  storeName: "",
  storeLocation: "",
  storeLogoPath: "",
  appName: "Shop POS",
  appIcon: "storefront",
  branchCode: "MAIN-01",
  industryType: "HARDWARE",
  customIndustryName: "",
  customIndustryDescription: "",
  countryCode: "PK",
  phone: "",
  email: "",
  address: "",
  taxRegistrationNumber: "",
  currencyCode: "PKR",
  currencySymbol: "Rs",
  symbolPlacement: "PREFIX",
  decimalPlaces: 2,
  taxName: "GST (FBR)",
  taxRate: "18.00",
  taxInclusive: false,
  receiptHeader: "Bismillah-ir-Rahman-ir-Rahim",
  receiptFooter: "Shukriya! Thank you for shopping with us. JazakAllah Khair.",
  receiptPaperWidth: "80mm",
  thermalPrinterName: "",
  a4PrinterName: "",
  loadSampleProducts: false,
  cloudVaultEnabled: false,
  cloudSupabaseUrl: "",
  cloudSupabaseAnonKey: "",
  cloudSupabaseBucket: "shop-backups",
  cloudEmail: "",
  cloudPassword: "",
  cloudAuthMode: "SIGNIN",
  cloudConnectedEmail: "",
  showTaxNumberOnReceipt: true,
  showContactOnReceipt: true,
  ownerName: "",
  ownerEmail: "",
  ownerPassword: "",
  ownerPin: "1234",
  registerCode: "POS-01",
  registerName: "Main Billing Counter",
  enabledPaymentMethodCodes: ["CASH", "CARD", "RAAST", "JAZZCASH", "EASYPAISA", "STORE_CREDIT"],
  stockLocations: [
    {
      code: "MAIN_SHOP",
      name: "Main Shop / Billing Counter",
      type: "FRONT_DISPLAY",
      isDefault: true,
      description: "Primary sales counter and customer-facing product display",
    },
    {
      code: "GODOWN_1",
      name: "Godown 1 (Bulk & Heavy Stock)",
      type: "STORE_ROOM",
      isDefault: false,
      description: "Pipes, steel bars, sanitary fittings & heavy bulk cartons",
    },
    {
      code: "GODOWN_2",
      name: "Godown 2 (Hardware & Tools)",
      type: "STORE_ROOM",
      isDefault: false,
      description: "Fasteners, electrical supplies, cables & boxed power tools",
    },
    {
      code: "GODOWN_3",
      name: "Godown 3 (Paints & Solvents)",
      type: "STORE_ROOM",
      isDefault: false,
      description: "Enamels, distempers, primers, thinners & chemical drums",
    },
  ],
  keyboardShortcuts: [
    {
      actionCode: "SAVE_AND_PRINT",
      actionName: "Complete Sale & Print Thermal Receipt",
      keyCombination: "Ctrl+S",
      category: "BILLING",
      isEnabled: true,
    },
    {
      actionCode: "SEARCH_PRODUCT",
      actionName: "Focus Product Search / Scanner",
      keyCombination: "Alt+S",
      category: "NAVIGATION",
      isEnabled: true,
    },
    {
      actionCode: "CUSTOMER_KHATA",
      actionName: "Select Customer Udhaar / Khata",
      keyCombination: "Alt+K",
      category: "BILLING",
      isEnabled: true,
    },
    {
      actionCode: "TENDER_CASH",
      actionName: "Quick Cash Payment Tender",
      keyCombination: "F1",
      category: "TENDERS",
      isEnabled: true,
    },
    {
      actionCode: "TENDER_DIGITAL",
      actionName: "Card / Raast QR Payment Tender",
      keyCombination: "F2",
      category: "TENDERS",
      isEnabled: true,
    },
    {
      actionCode: "CLEAR_CART",
      actionName: "Clear / Cancel Current Bill",
      keyCombination: "Escape",
      category: "BILLING",
      isEnabled: true,
    },
  ],
  backupDestination: "LOCAL_DISK",
  destinationPath: "./backups",
  backupFrequency: "DAILY",
  backupTime: "22:00",
  backupRetentionDays: 30,
  backupIncludeLedgers: true,
  backupIncludeSalesHistory: true,
  isAutoBackupEnabled: true,
};

export const STEP_NAMES: Record<number, string> = {
  1: "Store & Regional Identity",
  2: "Shop & Godowns (Inventory)",
  3: "POS Terminal & Payments",
  4: "Cashier Keyboard Hotkeys",
  5: "Master Security & Local Backup",
};

export const APP_ICON_PRESETS = [
  { name: "Storefront", icon: "storefront" },
  { name: "POS Terminal", icon: "point_of_sale" },
  { name: "Supermarket", icon: "shopping_cart" },
  { name: "Apparel", icon: "checkroom" },
  { name: "Pharmacy", icon: "local_pharmacy" },
  { name: "Electronics", icon: "devices" },
  { name: "Bakery", icon: "local_dining" },
];

export const TOTAL_STEPS = 3;

export const SETUP_STEPS = [
  { step: 1, label: "Store & Tax", icon: "storefront", desc: "Identity, Region & Tax" },
  { step: 2, label: "Owner & Cloud", icon: "shield_person", desc: "Offline Login & Cloud Vault" },
  { step: 3, label: "Printer & Launch", icon: "rocket_launch", desc: "Printers, Sample Data & Go" },
] as const;

export const BACKUP_DESTINATION_OPTIONS = [
  { id: "LOCAL_DISK", label: "Local Drive / Folder", icon: "hard_drive", desc: "Fast local disk or secondary partition" },
  { id: "EXTERNAL_USB", label: "External USB / SSD", icon: "usb", desc: "Removable hardware flash drive" },
  { id: "CLOUD_SYNC", label: "Network / Cloud Sync", icon: "cloud", desc: "Dropbox, OneDrive, or LAN folder" },
] as const;

export const BACKUP_FREQUENCY_OPTIONS = [
  { id: "DAILY", label: "Daily Scheduled" },
  { id: "SHIFT_CLOSE", label: "On Shift Close (EOD)" },
  { id: "WEEKLY", label: "Weekly Snapshot" },
  { id: "MANUAL", label: "Manual Only" },
] as const;

export const BACKUP_RETENTION_PRESETS = [7, 30, 90] as const;

export const INITIAL_SETUP_WIZARD_STATE = {
  currentStep: "gateway",
} as const;

export const INITIAL_BACKUP_RESTORE_STATE = {
  isRestoring: false,
  selectedBackup: null,
  error: null,
} as const;

export * from "./sample-backup";
