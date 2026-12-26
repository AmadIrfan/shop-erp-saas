export interface PosStoreLocation {
  id: string;
  name: string;
  code: string;
  isDefault?: boolean;
}

export interface PosPaymentMethod {
  id: string;
  code: string;
  displayName: string;
  icon: string;
  allowsChange: boolean;
  requiresReference: boolean;
}

export interface PosDenomination {
  id: string;
  currencyCode: string;
  value: string;
  displayLabel?: string;
  label?: string;
}

export interface PosStoreInfo {
  storeName: string;
  receiptHeader?: string | null;
  receiptFooter?: string | null;
  phone?: string | null;
  taxRegistrationNumber?: string | null;
  currencyCode?: string;
  currencySymbol?: string;
  invoiceNumberFormat?: string | null;
  customerUniquenessRule?: string | null;
  defaultCountryCode?: string | null;
  defaultPrintFormat?: string | null;
  invoiceCodeType?: string | null;
  printCopies?: number | null;
  showStorePhone?: boolean | null;
  showTaxNumber?: boolean | null;
  showCashierName?: boolean | null;
  showInvoiceNotes?: boolean | null;
  thermalPaperWidth?: string | null;
  thermalPrinterName?: string | null;
  a4PrinterName?: string | null;
}

export interface PosCustomerRecord {
  id: string;
  name: string;
  imageUrl?: string | null;
  tier?: string | null;
  phone?: string | null;
  whatsappNumber?: string | null;
  cnic?: string | null;
  email?: string | null;
  address?: string | null;
  currentBalance?: string | null;
}

export interface PosTaxRule {
  id: string;
  name: string;
  rate: string;
  isInclusive: boolean;
  isDefault: boolean;
}

export interface PosMetadataPayload {
  locations: PosStoreLocation[];
  paymentMethods: PosPaymentMethod[];
  denominations: PosDenomination[];
  store: PosStoreInfo | null;
  taxRules?: PosTaxRule[];
  defaultTaxRule?: PosTaxRule | null;
}

export interface PosCartItem {
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  unitType: "PRIMARY" | "LOOSE";
  primaryUnitSymbol: string;
  looseUnitSymbol?: string;
  allowLooseSale: boolean;
  primaryPrice: number;
  loosePrice: number;
  packConversionFactor: number;
  unitPrice: number;
  originalPrice?: number;
  costPrice?: number;
  discountPercent?: number;
  unitSymbol: string;
  taxRate: number;
  availablePrimaryStock: number;
}

export interface PosPaymentEntry {
  id: string;
  paymentMethodCode: string;
  displayName: string;
  amount: number;
  reference?: string;
}

export interface PosOrderRecord {
  id: string;
  orderNumber: string;
  storeLocationId?: string | null;
  storeName: string;
  cashierName?: string | null;
  subtotal: string;
  tax: string;
  discount: string;
  total: string;
  paidAmount?: string | null;
  balanceDue?: string | null;
  amountTendered: string;
  changeGiven: string;
  status: string;
  paymentStatus?: string;
  fulfillmentStatus?: string;
  collectedByName?: string | null;
  paymentMethod: string;
  draftTitle?: string | null;
  customerId?: string | null;
  customer?: PosCustomerRecord | null;
  tradespersonId?: string | null;
  tradesperson?: { id: string; name: string; phone?: string | null; tradeSpecialty?: string | null } | null;
  notes?: string | null;
  createdAt: string;
  items: Array<{
    id?: string;
    productId: string;
    productName: string;
    quantity: string | number;
    unitType: string;
    unitSymbol: string;
    unitPrice: string | number;
    lineTotal: string | number;
    isCollected?: boolean;
  }>;
  payments: Array<{
    id?: string;
    installmentNumber?: number | null;
    paymentMethodCode: string;
    amount: string | number;
    balanceAfter?: string | number | null;
    reference?: string | null;
    collectedByName?: string | null;
    notes?: string | null;
    createdAt?: string;
  }>;
  returns?: Array<{
    id: string;
    returnNumber: string;
    refundMethod: string;
    totalRefund: string | number;
    reason?: string | null;
    performedByName?: string | null;
    createdAt: string;
    items: Array<{
      id: string;
      productName: string;
      quantity: string | number;
      unitPrice: string | number;
      lineRefund: string | number;
    }>;
  }>;
}
