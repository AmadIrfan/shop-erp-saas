import type { CustomerFormValues } from "../types";

export const CUSTOMER_DETAIL_SECTION_OPTIONS = [
  { value: "INVOICES" as const, label: "Invoices", icon: "receipt_long" },
  { value: "PAYMENTS" as const, label: "Payments", icon: "payments" },
  { value: "LEDGER" as const, label: "Ledger", icon: "account_balance_wallet" },
  { value: "MESSAGES" as const, label: "Messages", icon: "chat" },
  { value: "ACTIVITIES" as const, label: "Activities", icon: "history" },
  { value: "TREND" as const, label: "Purchase Trend", icon: "trending_up" },
];

export const CUSTOMER_TYPE_OPTIONS = [
  { value: "INDIVIDUAL" as const, label: "Individual", icon: "person" },
  { value: "BUSINESS" as const, label: "Business", icon: "business" },
];

export const TRADE_SPECIALTY_OPTIONS = [
  { value: "", label: "None / Regular Customer" },
  { value: "CARPENTER", label: "Carpenter" },
  { value: "PLUMBER", label: "Plumber" },
  { value: "ELECTRICIAN", label: "Electrician" },
  { value: "CONTRACTOR", label: "Contractor" },
  { value: "MASON", label: "Mason" },
  { value: "PAINTER", label: "Painter" },
];

export const PAYMENT_TERMS_OPTIONS = [
  { value: "DUE_ON_RECEIPT", label: "Due on Receipt" },
  { value: "NET_7", label: "Net 7 Days" },
  { value: "NET_15", label: "Net 15 Days" },
  { value: "NET_30", label: "Net 30 Days" },
];

export const CUSTOMER_SEGMENT_TABS = [
  { value: "ALL" as const, label: "All Customers", icon: "groups" },
  { value: "PENDING" as const, label: "Pending Balance", icon: "account_balance_wallet" },
  { value: "OVER_LIMIT" as const, label: "Over Limit", icon: "warning" },
  { value: "VIP_WHOLESALE" as const, label: "VIP & Wholesale", icon: "verified" },
  { value: "INACTIVE_30D" as const, label: "Inactive 30d", icon: "schedule" },
];

export const CUSTOMER_CHART_PERIOD_OPTIONS = [
  { value: "MONTHLY" as const, label: "Monthly" },
  { value: "YEARLY" as const, label: "Yearly" },
];

export const INITIAL_CUSTOMER_FORM: CustomerFormValues = {
  name: "",
  imageUrl: "",
  phone: "",
  secondaryPhones: [],
  sameWhatsappAsPhone: true,
  whatsappNumber: "",
  cnic: "",
  email: "",
  secondaryEmails: [],
  address: "",
  sameShippingAsBilling: true,
  shippingAddress: "",
  taxNumber: "",
  customerType: "INDIVIDUAL",
  tradeSpecialty: "",
  paymentTerms: "DUE_ON_RECEIPT",
  tier: "Regular",
  allowCredit: false,
  creditLimit: "0",
  openingBalance: "0",
  notes: "",
};

export const CUSTOMER_SORT_OPTIONS = [
  { value: "RECENT", label: "Most Recent" },
  { value: "BALANCE_DESC", label: "Highest Pending" },
  { value: "SPENT_DESC", label: "Highest Spent" },
];

export const CUSTOMER_TIER_OPTIONS = [
  { value: "Regular" as const, label: "Regular", icon: "person" },
  { value: "VIP" as const, label: "VIP", icon: "star" },
  { value: "Wholesale" as const, label: "Wholesale", icon: "storefront" },
];

export const CUSTOMER_FILTER_GROUPS = [
  {
    key: "tier",
    label: "Customer Tier",
    options: [
      { value: "Regular", label: "Regular" },
      { value: "VIP", label: "VIP" },
      { value: "Wholesale", label: "Wholesale" },
    ],
  },
  {
    key: "contact",
    label: "Contact Channels",
    options: [
      { value: "HAS_WHATSAPP", label: "Has WhatsApp" },
      { value: "HAS_PHONE", label: "Has Phone" },
      { value: "HAS_CNIC", label: "Has CNIC" },
      { value: "HAS_EMAIL", label: "Has Email" },
    ],
  },
  {
    key: "activity",
    label: "Purchase Activity",
    options: [
      { value: "HAS_INVOICES", label: "Has Invoices" },
      { value: "NO_INVOICES", label: "No Invoices" },
      { value: "ACTIVE_30D", label: "Active (30d)" },
      { value: "INACTIVE_30D", label: "Inactive (30d+)" },
    ],
  },
  {
    key: "credit",
    label: "Credit & Balance",
    options: [
      { value: "HAS_BALANCE", label: "Pending Due" },
      { value: "OVER_LIMIT", label: "Over Limit" },
      { value: "SETTLED", label: "Settled (0)" },
      { value: "CREDIT_ENABLED", label: "Credit Enabled" },
    ],
  },
  {
    key: "spent",
    label: "Lifetime Spend",
    options: [
      { value: "GT_1000", label: "1,000+" },
      { value: "GT_10000", label: "10,000+" },
      { value: "GT_50000", label: "50,000+" },
    ],
  },
];
