import type {
  ProductsComponentState,
  ProductFormValues,
  StockTransferFormValues,
  CategoryFormValues,
} from "../types";

export const INITIAL_PRODUCTS_STATE: ProductsComponentState = {
  searchQuery: "",
  selectedCategoryId: "ALL",
  selectedLocationId: "ALL",
  isProductModalOpen: false,
  isBulkImportModalOpen: false,
  editingProduct: null,
  isCategoryModalOpen: false,
  isTransferModalOpen: false,
  transferProduct: null,
  isQrModalOpen: false,
  qrProduct: null,
  isActivityModalOpen: false,
  activityProduct: null,
  activities: [],
  isLoadingActivities: false,
};

export const INITIAL_PRODUCT_FORM_VALUES: ProductFormValues = {
  name: "",
  sku: "",
  barcode: "",
  brand: "",
  description: "",
  supplierName: "",
  taxRate: "0",
  categoryId: "",
  subcategoryId: "",
  categoryIds: [],
  primaryCategoryId: "",
  primaryUnitId: "",
  secondaryUnitId: "",
  allowLooseSale: false,
  packConversionFactor: "",
  loosePrice: "",
  price: "",
  costPrice: "",
  minStockThreshold: 5,
  totalAvailableStock: 0,
  updateReason: "Regular stock update",
  dimensionLength: "",
  dimensionWidth: "",
  dimensionThickness: "",
  dimensionUnit: "FT",
  dimensionLabel: "",
  densityOrGrade: "",
  colorOrFinish: "",
  measurements: [],
  images: [],
  locationStocks: [],
};

export const INITIAL_STOCK_TRANSFER_VALUES: StockTransferFormValues = {
  productId: "",
  fromLocationId: "",
  toLocationId: "",
  quantity: 1,
  reason: "Inter-godown replenishment",
};

export const INITIAL_CATEGORY_FORM_VALUES: CategoryFormValues = {
  name: "",
  slug: "",
  icon: "category",
  description: "",
  parentId: "",
};

export const INITIAL_UNIT_FORM_VALUES = {
  name: "",
  code: "",
  symbol: "",
  category: "COUNT",
  allowDecimal: false,
};

export const AUDIT_REASON_PRESETS = [
  "Wholesale supplier price increase",
  "Supplier price drop / discount",
  "Physical godown audit count adjustment",
  "Product specification / dimensions correction",
  "Stock replenishment from factory",
  "Defective item removal",
];

export const ACTION_TYPE_META: Record<string, { label: string; badgeVariant: "default" | "secondary" | "destructive" | "outline" }> = {
  CREATION: { label: "Created", badgeVariant: "default" },
  PRICE_UPDATE: { label: "Price Adjusted", badgeVariant: "destructive" },
  COST_UPDATE: { label: "Cost Adjusted", badgeVariant: "secondary" },
  STOCK_ADJUSTMENT: { label: "Stock Corrected", badgeVariant: "outline" },
  TRANSFER: { label: "Inter-Godown Transfer", badgeVariant: "secondary" },
  DETAIL_UPDATE: { label: "Details Updated", badgeVariant: "outline" },
};

