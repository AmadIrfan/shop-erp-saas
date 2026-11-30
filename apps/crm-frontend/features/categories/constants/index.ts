import type {
  CategoriesComponentState,
  CategoryFormValues,
  CategoryDetailsState,
} from "../types";

export const INITIAL_CATEGORIES_STATE: CategoriesComponentState = {
  viewMode: "table",
  searchQuery: "",
  statusFilter: "ALL",
  scopeFilter: "ALL",
  dateFilter: "ALL",
  isModalOpen: false,
  editingCategory: null,
  parentFilterId: "ALL",
  isSubmitting: false,
  isReordering: false,
};

export const INITIAL_CATEGORY_DETAILS_STATE: CategoryDetailsState = {
  activeTab: "subcategories",
  activityScope: "category",
  isEditModalOpen: false,
  isAddSubModalOpen: false,
  isStatusToggling: false,
  isDeleteDialogOpen: false,
  isDeleting: false,
  activities: [],
  allActivities: [],
  isLoadingActivities: false,
};

export const INITIAL_CATEGORY_FORM: CategoryFormValues = {
  name: "",
  slug: "",
  icon: "category",
  description: "",
  parentId: "",
  parentIds: [],
  colorBadge: "#4f46e5",
  searchKeywords: [],
  defaultTaxRate: "0",
  defaultMarkupPercent: "20",
  hsCode: "",
  attributeSchema: [],
};

export const CATEGORY_COLOR_PRESETS = [
  { value: "#4f46e5", label: "Indigo" },
  { value: "#0284c7", label: "Sky Blue" },
  { value: "#059669", label: "Emerald" },
  { value: "#d97706", label: "Amber" },
  { value: "#dc2626", label: "Rose" },
  { value: "#7c3aed", label: "Violet" },
  { value: "#475569", label: "Slate" },
];

export const CATEGORY_STATUS_OPTIONS = [
  { value: "ALL", label: "All Active Statuses" },
  { value: "ACTIVE", label: "Active Only", icon: "check_circle" },
  { value: "DISABLED", label: "Disabled Only", icon: "close" },
  { value: "TRASH", label: "Trash / Soft-Deleted", icon: "delete" },
];

export const CATEGORY_SCOPE_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  { value: "PARENT", label: "Parent Departments Only", icon: "folder" },
  { value: "SUB", label: "Subcategories Only", icon: "subdirectory_arrow_right" },
];

export const CATEGORY_DATE_OPTIONS = [
  { value: "ALL", label: "All Time" },
  { value: "TODAY", label: "Created Today", icon: "schedule" },
  { value: "WEEK", label: "Created This Week", icon: "schedule" },
  { value: "MONTH", label: "Created This Month", icon: "schedule" },
];

export const CATEGORY_ICON_PRESETS = [
  { value: "category", label: "General Category" },
  { value: "construction", label: "Construction & Tools" },
  { value: "handyman", label: "Hardware & Fasteners" },
  { value: "shelves", label: "Sheets & Boards" },
  { value: "warehouse", label: "Raw Materials" },
  { value: "layers", label: "Foam & Mattresses" },
  { value: "inventory_2", label: "Boxes & Packages" },
  { value: "store", label: "Sanitary & Bath" },
];

export const CATEGORY_ACTION_TYPE_META: Record<
  string,
  { label: string; badgeVariant: "default" | "secondary" | "destructive" | "outline" }
> = {
  CREATION: { label: "Category Created", badgeVariant: "default" },
  SUBCATEGORY_ADDED: { label: "Subcategory Added", badgeVariant: "secondary" },
  UPDATE: { label: "Details Updated", badgeVariant: "outline" },
  STATUS_CHANGE: { label: "Status Toggled", badgeVariant: "destructive" },
  REORDER: { label: "Display Reordered", badgeVariant: "secondary" },
  DELETION: { label: "Moved to Trash", badgeVariant: "destructive" },
  RESTORE: { label: "Restored from Trash", badgeVariant: "default" },
};

export * from "./taxonomy-presets";
