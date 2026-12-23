export const DATE_PRESET_OPTIONS = [
  { value: "TODAY" as const, label: "Today" },
  { value: "YESTERDAY" as const, label: "Yesterday" },
  { value: "LAST_7_DAYS" as const, label: "7 Days" },
  { value: "THIS_MONTH" as const, label: "Month" },
];

export const REPORT_TAB_OPTIONS = [
  { value: "ORDERS" as const, label: "Sales Ledger", icon: "receipt_long" },
  { value: "TOP_PRODUCTS" as const, label: "Top Products", icon: "inventory_2" },
  { value: "Z_REPORT" as const, label: "Thermal Z-Report", icon: "receipt" },
  { value: "A4_REPORT" as const, label: "A4 Executive", icon: "description" },
];
