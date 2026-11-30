export interface UnitOfMeasureItem {
  id: string;
  code: string;
  name: string;
  category: string;
  symbol: string;
  allowDecimal: boolean;
  conversionFactor?: string | null;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  colorBadge?: string | null;
  searchKeywords?: string[] | null;
  defaultTaxRate?: string | null;
  defaultMarkupPercent?: string | null;
  hsCode?: string | null;
  attributeSchema?: Array<{
    name: string;
    type: "text" | "number" | "select";
    options?: string[];
    isRequired?: boolean;
  }> | null;
  parentId: string | null;
  subcategories?: CategoryItem[];
}

export interface ProductImageItem {
  id: string;
  url: string;
  alt?: string;
  isPrimary?: boolean;
}

export interface ProductMeasurementItem {
  id: string;
  attribute: string;
  value: string;
  unitCode: string;
  unitSymbol: string;
}

export interface ProductSpecificationItem {
  id: string;
  productId: string;
  dimensionLength?: string | null;
  dimensionWidth?: string | null;
  dimensionThickness?: string | null;
  dimensionUnit?: string | null;
  dimensionLabel?: string | null;
  densityOrGrade?: string | null;
  colorOrFinish?: string | null;
  measurements?: ProductMeasurementItem[] | null;
}

export interface ProductLocationStockItem {
  id: string;
  productId: string;
  locationId: string;
  quantity: number;
  locationName: string;
  locationCode: string;
  locationType: string;
}

export interface ProductItem {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  categoryId: string | null;
  subcategoryId: string | null;
  primaryUnitId: string | null;
  secondaryUnitId: string | null;
  unit: string;
  brand: string | null;
  description?: string | null;
  supplierName?: string | null;
  taxRate?: string | null;
  price: string;
  costPrice: string | null;
  allowLooseSale?: boolean;
  packConversionFactor?: string | null;
  loosePrice?: string | null;
  images?: ProductImageItem[] | null;
  stockQuantity: number;
  minStockThreshold: number;
  isAvailable: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  category?: CategoryItem;
  subcategory?: CategoryItem;
  categories?: Array<{
    id: string;
    name: string;
    slug: string;
    icon: string;
    colorBadge: string;
    isPrimary: boolean;
    isSubcategory: boolean;
  }>;
  categoryIds?: string[];
  primaryUnit?: UnitOfMeasureItem;
  secondaryUnit?: UnitOfMeasureItem;
  specifications?: ProductSpecificationItem | null;
  locations: ProductLocationStockItem[];
}

export interface ProductActivityItem {
  id: string;
  productId: string;
  actionType: string;
  fieldName?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  reason: string;
  notes?: string | null;
  performedByName: string;
  performedByEmail?: string | null;
  createdAt: Date;
}

export interface ProductFormValues {
  id?: string;
  name: string;
  sku: string;
  barcode: string;
  brand: string;
  description: string;
  supplierName: string;
  taxRate: string;
  categoryId: string;
  subcategoryId: string;
  categoryIds?: string[];
  primaryCategoryId?: string;
  primaryUnitId: string;
  secondaryUnitId: string;
  allowLooseSale: boolean;
  packConversionFactor: string;
  loosePrice: string;
  price: string;
  costPrice: string;
  minStockThreshold: number;
  totalAvailableStock: number;
  updateReason: string;
  // Dynamic Physical Measurements & Specifications
  dimensionLength: string;
  dimensionWidth: string;
  dimensionThickness: string;
  dimensionUnit: string;
  dimensionLabel: string;
  densityOrGrade: string;
  colorOrFinish: string;
  measurements: ProductMeasurementItem[];
  images: ProductImageItem[];
  // Initial location stocks
  locationStocks: Array<{ locationId: string; locationName: string; quantity: number }>;
}

export interface StockTransferFormValues {
  productId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  reason: string;
}

export interface CategoryFormValues {
  id?: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  parentId: string;
}

export interface ProductsComponentState {
  searchQuery: string;
  selectedCategoryId: string;
  selectedLocationId: string;
  isProductModalOpen: boolean;
  isBulkImportModalOpen: boolean;
  editingProduct: ProductItem | null;
  isCategoryModalOpen: boolean;
  isTransferModalOpen: boolean;
  transferProduct: ProductItem | null;
  isQrModalOpen: boolean;
  qrProduct: ProductItem | null;
  isActivityModalOpen: boolean;
  activityProduct: ProductItem | null;
  activities: ProductActivityItem[];
  isLoadingActivities: boolean;
}

export interface AuditReasonItem {
  id?: string;
  code: string;
  name: string;
  category: string;
  requiresNote?: boolean;
  displayOrder: number;
}

export interface BulkImportRowPayload {
  name: string;
  sku: string;
  barcode?: string;
  brand?: string;
  category?: string;
  subcategory?: string;
  primaryUnit?: string;
  price: number;
  costPrice?: number;
  minStockThreshold?: number;
  openingStock?: number;
  allowLooseSale?: boolean;
  packConversionFactor?: number;
  looseUnit?: string;
  loosePrice?: number;
  length?: string;
  lengthUnit?: string;
  width?: string;
  widthUnit?: string;
  weight?: string;
  weightUnit?: string;
  imageUrl?: string;
}

export interface BulkImportResponse {
  created: number;
  updated: number;
  skipped: number;
  categoriesCreated: number;
  errors: Array<{ row: number; sku: string; message: string }>;
}


