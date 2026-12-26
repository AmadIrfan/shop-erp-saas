export interface SetupPayload {
  storeName: string;
  appName?: string;
  appIcon?: string;
  branchCode?: string;
  industryType?: string;
  customIndustryName?: string;
  countryCode?: string;
  phone?: string;
  email?: string;
  address?: string;
  taxRegistrationNumber?: string;
  currencyCode: string;
  currencySymbol: string;
  symbolPlacement?: "PREFIX" | "SUFFIX";
  decimalPlaces?: number;
  taxName?: string;
  taxRate?: string;
  taxInclusive?: boolean;
  receiptHeader?: string;
  receiptFooter?: string;
  thermalPrinterName?: string;
  a4PrinterName?: string;
  loadSampleProducts?: boolean;
  ownerName: string;
  ownerEmail: string;
  ownerPassword?: string;
  ownerPin?: string;
  registerCode?: string;
  registerName?: string;
  enabledPaymentMethodCodes?: string[];
  stockLocations?: Array<{
    code: string;
    name: string;
    type?: string;
    isDefault?: boolean;
    description?: string;
  }>;
  keyboardShortcuts?: Array<{
    actionCode: string;
    actionName: string;
    keyCombination: string;
    category?: string;
    isEnabled?: boolean;
  }>;
  backupConfiguration?: {
    backupDestination?: string;
    destinationPath?: string;
    frequency?: string;
    backupTime?: string;
    retentionDays?: number;
    includeLedgers?: boolean;
    includeSalesHistory?: boolean;
    isAutoBackupEnabled?: boolean;
  };
}

