import type { RestockFormValues, TransferStockFormValues } from "../types";

export const SEVERITY_FILTER_OPTIONS = [
  { value: "ALL" as const, label: "All Alerts" },
  { value: "OUT_OF_STOCK" as const, label: "Out of Stock (0)" },
  { value: "LOW_ONLY" as const, label: "Below Threshold (>0)" },
];

export const INITIAL_RESTOCK_FORM: RestockFormValues = {
  locationId: "",
  quantity: 10,
  reason: "",
  notes: "",
};

export const INITIAL_TRANSFER_FORM: TransferStockFormValues = {
  fromLocationId: "",
  toLocationId: "",
  quantity: 1,
  reason: "",
};
