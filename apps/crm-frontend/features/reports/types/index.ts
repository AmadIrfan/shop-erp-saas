export interface ReportLocationOption {
  id: string;
  name: string;
  code: string;
  type: string;
}

export interface DailySalesSummary {
  grossSales: string;
  totalTax: string;
  totalDiscount: string;
  netCollectedRevenue: string;
  paidOrdersCount: number;
  unpaidOrdersCount: number;
  unpaidTotal: string;
  voidedOrdersCount: number;
  voidedTotal: string;
  totalItemsSold: number;
  averageOrderValue: string;
}

export interface PaymentBreakdownItem {
  code: string;
  displayName: string;
  icon: string;
  amount: number;
  count: number;
}

export interface CashierBreakdownItem {
  cashierName: string;
  ordersCount: number;
  totalAmount: number;
}

export interface TopProductReportItem {
  productName: string;
  unitSymbol: string;
  quantity: number;
  revenue: number;
}

export interface SalesTrendBucket {
  label: string;
  revenue: number;
  orders: number;
}

export interface ReportOrderItem {
  id: string;
  orderNumber: string;
  customerId?: string | null;
  customerName?: string | null;
  cashierName?: string | null;
  subtotal: string;
  tax: string;
  discount: string;
  total: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  payments: Array<{ id: string; paymentMethodCode: string; amount: string; reference?: string | null }>;
}

export interface DailySalesReportPayload {
  startDate: string;
  endDate: string;
  locations: ReportLocationOption[];
  summary: DailySalesSummary;
  paymentBreakdown: PaymentBreakdownItem[];
  cashierBreakdown: CashierBreakdownItem[];
  topProducts: TopProductReportItem[];
  trend: SalesTrendBucket[];
  orders: ReportOrderItem[];
}

export type DateRangePreset = "TODAY" | "YESTERDAY" | "LAST_7_DAYS" | "THIS_MONTH" | "CUSTOM";

export interface ReportsPageState {
  report: DailySalesReportPayload;
  preset: DateRangePreset;
  startDate: string;
  endDate: string;
  storeLocationId: string;
  tab: "ORDERS" | "TOP_PRODUCTS" | "Z_REPORT" | "A4_REPORT";
  isLoading: boolean;
}
