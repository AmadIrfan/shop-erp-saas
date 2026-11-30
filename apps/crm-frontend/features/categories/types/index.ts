export interface CategoryAttributeDefinition {
  name: string;
  type: "text" | "number" | "select";
  options?: string[];
  isRequired?: boolean;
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
  attributeSchema?: CategoryAttributeDefinition[] | null;
  parentId: string | null;
  parentIds?: string[];
  parentCategories?: CategoryItem[];
  parentName?: string | null;
  subcategories?: CategoryItem[];
  displayOrder?: number;
  productCount?: number;
  isActive?: boolean;
  isDeleted?: boolean;
  deletedAt?: string | Date | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface CategoryFormValues {
  id?: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  parentId: string;
  parentIds?: string[];
  colorBadge: string;
  searchKeywords: string[];
  defaultTaxRate: string;
  defaultMarkupPercent: string;
  hsCode: string;
  attributeSchema: CategoryAttributeDefinition[];
}

export interface CategoryActivityItem {
  id: string;
  categoryId: string;
  actionType: "CREATION" | "UPDATE" | "STATUS_CHANGE" | "SUBCATEGORY_ADDED" | "REORDER" | "DELETION" | "RESTORE" | string;
  fieldName?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  description?: string | null;
  performedByName: string;
  createdAt: string | Date;
  categoryName?: string;
  categoryIcon?: string | null;
}

export interface CategoryFilterState {
  searchQuery: string;
  statusFilter: "ALL" | "ACTIVE" | "DISABLED" | "TRASH";
  scopeFilter: "ALL" | "PARENT" | "SUB";
  dateFilter: "ALL" | "TODAY" | "WEEK" | "MONTH";
  sortField?: "order" | "name" | "products" | "date";
  sortDirection?: "asc" | "desc";
}

export interface CategoriesComponentState extends CategoryFilterState {
  viewMode?: "table" | "activities";
  isModalOpen: boolean;
  editingCategory: CategoryItem | null;
  parentFilterId: string;
  isSubmitting: boolean;
  isReordering: boolean;
}

export interface CategoryDetailsData extends CategoryItem {
  parent?: CategoryItem | null;
  parentCategories?: CategoryItem[];
  parentIds?: string[];
  subcategories?: CategoryItem[];
  products?: Array<{
    id: string;
    name: string;
    sku: string;
    price: string;
    stockQuantity: number;
    unit: string;
  }>;
}

export interface CategoryDetailsState {
  activeTab: "subcategories" | "products" | "activities";
  activityScope: "category" | "all";
  isEditModalOpen: boolean;
  isAddSubModalOpen: boolean;
  isStatusToggling: boolean;
  isDeleteDialogOpen: boolean;
  isDeleting: boolean;
  activities: CategoryActivityItem[];
  allActivities: CategoryActivityItem[];
  isLoadingActivities: boolean;
}
