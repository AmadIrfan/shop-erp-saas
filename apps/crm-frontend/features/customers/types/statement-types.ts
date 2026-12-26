export interface StatementFilterValues {
  startDate?: string;
  endDate?: string;
  orderIds?: string[];
  paymentStatus: "ALL" | "PAID" | "UNPAID";
  includeItems: boolean;
  includePayments: boolean;
  includeLedger: boolean;
}

export interface StatementDialogState {
  datePreset: "ALL" | "THIS_MONTH" | "LAST_30" | "CUSTOM";
  startDate: string;
  endDate: string;
  paymentStatus: "ALL" | "PAID" | "UNPAID";
  invoiceMode: "ALL" | "SELECTED";
  selectedOrderIds: string[];
  includeItems: boolean;
  includePayments: boolean;
  includeLedger: boolean;
}

export const INITIAL_STATEMENT_STATE: StatementDialogState = {
  datePreset: "ALL",
  startDate: "",
  endDate: "",
  paymentStatus: "ALL",
  invoiceMode: "ALL",
  selectedOrderIds: [],
  includeItems: true,
  includePayments: true,
  includeLedger: true,
};

export function toYmdLocal(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function buildStatementPdfQueryUrl(
  apiBase: string,
  customerId: string,
  f: StatementFilterValues
): string {
  const qs = new URLSearchParams();
  if (f.startDate) qs.set("startDate", f.startDate);
  if (f.endDate) qs.set("endDate", f.endDate);
  if (f.orderIds?.length) qs.set("orderIds", f.orderIds.join(","));
  if (f.paymentStatus !== "ALL") qs.set("paymentStatus", f.paymentStatus);
  qs.set("includeItems", String(f.includeItems));
  qs.set("includePayments", String(f.includePayments));
  qs.set("includeLedger", String(f.includeLedger));
  return `${apiBase}/api/customers/${customerId}/statement-pdf?${qs.toString()}`;
}
