export interface StockLocationSummary {
  id: string;
  name: string;
  code: string;
  type: string;
  isDefault: boolean;
}

export interface ProductLocationQuantity {
  locationId: string;
  locationName: string;
  locationType: string;
  isDefault: boolean;
  quantity: number;
}

export interface LowStockProductItem {
  id: string;
  name: string;
  sku: string;
  barcode?: string | null;
  stockQuantity: number;
  minStockThreshold: number;
  costPrice?: string | null;
  price: string;
  supplierName?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  unitSymbol: string;
  isGlobalLow: boolean;
  isDefaultLow: boolean;
  deficit: number;
  locationStocks: ProductLocationQuantity[];
}

export interface LowStockReportSummary {
  totalAlerts: number;
  outOfStockCount: number;
  totalDeficitUnits: number;
  estimatedRestockCost: string;
}

export interface LowStockReportPayload {
  locations: StockLocationSummary[];
  products: LowStockProductItem[];
  summary: LowStockReportSummary;
}

export interface RestockFormValues {
  locationId: string;
  quantity: number;
  reason: string;
  notes: string;
}

export interface TransferStockFormValues {
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  reason: string;
}

export interface LowStockPageState {
  report: LowStockReportPayload;
  searchQuery: string;
  severityFilter: "ALL" | "OUT_OF_STOCK" | "LOW_ONLY";
  categoryFilter: string;
  locationFilter: string;
  isLoading: boolean;
  restockProduct: LowStockProductItem | null;
  transferProduct: LowStockProductItem | null;
}
