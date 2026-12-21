import type { CustomerFormValues } from "../types";

export const CUSTOMER_DETAIL_SECTION_OPTIONS = [
  { value: "INVOICES" as const, label: "Invoices", icon: "receipt_long" },
  { value: "LEDGER" as const, label: "Ledger", icon: "account_balance_wallet" },
  { value: "MESSAGES" as const, label: "Messages", icon: "chat" },
  { value: "ACTIVITIES" as const, label: "Activities", icon: "history" },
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
  whatsappNumber: "",
  cnic: "",
  email: "",
  secondaryEmails: [],
  address: "",
  tier: "Regular",
  allowCredit: false,
  creditLimit: "0",
  notes: "",
};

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
    label: "Contact Info",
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
      { value: "HAS_INVOICES", label: "Has Linked Invoices" },
      { value: "NO_INVOICES", label: "No Invoices Yet" },
    ],
  },
];
