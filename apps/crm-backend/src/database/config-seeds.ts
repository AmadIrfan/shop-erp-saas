// ==========================================
// CONFIGURATION, HARDWARE & ONBOARDING SEEDS
// ==========================================

export const INITIAL_SETUP_STEPS = [
  {
    stepNumber: 1,
    stepCode: "STORE_PROFILE",
    title: "Store & Regional Identity",
    subtitle: "Brand identity, hardware vertical & currency",
    icon: "storefront",
    displayOrder: 1,
    isRequired: true,
  },
  {
    stepNumber: 2,
    stepCode: "STORE_LOCATIONS",
    title: "Stores & Warehouses (Inventory)",
    subtitle: "Main store counter & warehouse locations",
    icon: "warehouse",
    displayOrder: 2,
    isRequired: true,
  },
  {
    stepNumber: 3,
    stepCode: "BILLING_RECEIPT",
    title: "POS Terminal & Payments",
    subtitle: "Register terminal, DB tenders & thermal print",
    icon: "point_of_sale",
    displayOrder: 3,
    isRequired: true,
  },
  {
    stepNumber: 4,
    stepCode: "KEYBOARD_HOTKEYS",
    title: "Cashier Keyboard Hotkeys",
    subtitle: "Mice-free rapid billing shortcuts (Ctrl+S, F1)",
    icon: "keyboard",
    displayOrder: 4,
    isRequired: true,
  },
  {
    stepNumber: 5,
    stepCode: "SECURITY_BACKUP",
    title: "Master Security & Local Backup",
    subtitle: "Owner PIN, master pass & auto-backup folder",
    icon: "shield_person",
    displayOrder: 5,
    isRequired: true,
  },
];

export const INITIAL_STOCK_LOCATIONS = [
  {
    code: "MAIN_SHOP",
    name: "Main Store / Billing Counter",
    type: "FRONT_DISPLAY",
    isDefault: true,
    description: "Primary sales counter and customer-facing product display",
    displayOrder: 1,
  },
];

export * from "./shortcut-seeds";

export const INITIAL_BACKUP_CONFIGURATION = {
  backupDestination: "LOCAL_DISK",
  destinationPath: "./backups",
  frequency: "DAILY",
  backupTime: "22:00",
  retentionDays: 30,
  includeLedgers: true,
  includeSalesHistory: true,
  isAutoBackupEnabled: true,
};

