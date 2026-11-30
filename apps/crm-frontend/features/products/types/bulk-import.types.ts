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

export interface CategoryFormValues {
  id?: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  parentId: string;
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
