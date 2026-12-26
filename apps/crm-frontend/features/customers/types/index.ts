import type { PosOrderRecord } from "@/features/pos/types";

export interface CustomerDirectoryItem {
  id: string;
  name: string;
  imageUrl?: string | null;
  phone?: string | null;
  secondaryPhones?: string[];
  whatsappNumber?: string | null;
  cnic?: string | null;
  email?: string | null;
  secondaryEmails?: string[];
  address?: string | null;
  shippingAddress?: string | null;
  taxNumber?: string | null;
  customerType?: string;
  tradeSpecialty?: string | null;
  paymentTerms?: string;
  tier: string;
  allowCredit?: boolean;
  creditLimit?: string | null;
  currentBalance?: string | null;
  notes?: string | null;
  invoiceCount: number;
  totalSpent: string;
  lastPurchaseAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerActivityRecord {
  id: string;
  customerId: string;
  actionType: string;
  fieldName?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  notes?: string | null;
  performedByName: string;
  createdAt: string;
}

export interface CustomerMessageLogRecord {
  id: string;
  customerId?: string | null;
  orderId?: string | null;
  channel: string;
  recipient: string;
  subject?: string | null;
  messageBody: string;
  status: string;
  externalId?: string | null;
  errorMessage?: string | null;
  sentByName: string;
  createdAt: string;
}

export interface CustomerLedgerEntryRecord {
  id: string;
  customerId: string;
  orderId?: string | null;
  transactionType: "DEBIT" | "CREDIT" | string;
  amount: string;
  runningBalance: string;
  paymentMethod?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface PendingBillFormValues {
  amount: string;
  referenceNumber: string;
  notes: string;
}

export interface CustomerPaymentFormValues {
  amount: string;
  paymentMethod: string;
  reference: string;
  orderId: string;
  notes: string;
}

export interface LinkedTradespersonItem {
  linkId: string;
  id: string;
  name: string;
  phone?: string | null;
  tradeSpecialty: string;
  notes?: string | null;
}

export interface LinkedClientItem {
  linkId: string;
  id: string;
  name: string;
  phone?: string | null;
  roleLabel?: string | null;
  ordersCount: number;
  totalVolume: string;
}

export interface TradespersonOption {
  id: string;
  name: string;
  phone?: string | null;
  tradeSpecialty?: string | null;
}

export interface CustomerDetailsPayload {
  customer: CustomerDirectoryItem;
  invoices: PosOrderRecord[];
  activities?: CustomerActivityRecord[];
  messageLogs?: CustomerMessageLogRecord[];
  ledgerEntries?: CustomerLedgerEntryRecord[];
  linkedTradespeople?: LinkedTradespersonItem[];
  linkedClients?: LinkedClientItem[];
  availableTradespeople?: TradespersonOption[];
  referredOrdersCount?: number;
  referredTotalVolume?: string;
}

export interface CustomerFormValues {
  name: string;
  imageUrl: string;
  phone: string;
  secondaryPhones: string[];
  sameWhatsappAsPhone?: boolean;
  whatsappNumber: string;
  cnic: string;
  email: string;
  secondaryEmails: string[];
  address: string;
  sameShippingAsBilling?: boolean;
  shippingAddress: string;
  taxNumber: string;
  customerType: "INDIVIDUAL" | "BUSINESS";
  tradeSpecialty?: string;
  paymentTerms: "DUE_ON_RECEIPT" | "NET_7" | "NET_15" | "NET_30";
  tier: "Regular" | "VIP" | "Wholesale";
  allowCredit: boolean;
  creditLimit: string;
  openingBalance?: string;
  notes: string;
}

export type CustomerSegment = "ALL" | "PENDING" | "OVER_LIMIT" | "VIP_WHOLESALE" | "INACTIVE_30D";

export interface CustomersPageState {
  customers: CustomerDirectoryItem[];
  search: string;
  sortBy: "RECENT" | "BALANCE_DESC" | "SPENT_DESC";
  segment: CustomerSegment;
  filters: {
    tier: string;
    contact: string;
    activity: string;
    credit: string;
    spent: string;
  };
  isLoading: boolean;
  deleteTarget: CustomerDirectoryItem | null;
  referenceNow?: number;
}
