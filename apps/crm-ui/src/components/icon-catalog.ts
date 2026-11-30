export interface IconCatalogItem {
  name: string;
  label: string;
  category: "HARDWARE" | "COMMERCE" | "LOGISTICS" | "BUILDING" | "SYSTEM";
  keywords: string[];
}

export interface IconCategoryOption {
  id: string;
  label: string;
  icon: string;
}

export const ICON_CATEGORIES: IconCategoryOption[] = [
  { id: "ALL", label: "All Icons", icon: "category" },
  { id: "HARDWARE", label: "Tools & Hardware", icon: "construction" },
  { id: "COMMERCE", label: "Retail & Sales", icon: "storefront" },
  { id: "LOGISTICS", label: "Inventory & Storage", icon: "inventory_2" },
  { id: "BUILDING", label: "Building & Office", icon: "home" },
  { id: "SYSTEM", label: "System & Tags", icon: "settings" },
];

export const ICON_CATALOG: IconCatalogItem[] = [
  // --- TOOLS & HARDWARE ---
  { name: "construction", label: "Construction Tools", category: "HARDWARE", keywords: ["tools", "hammer", "wrench", "build"] },
  { name: "handyman", label: "Handyman & Repair", category: "HARDWARE", keywords: ["repair", "fix", "service", "hardware"] },
  { name: "tune", label: "Adjustments / Precision", category: "HARDWARE", keywords: ["sliders", "settings", "measure", "calibrate"] },
  { name: "ac_unit", label: "HVAC & Cooling", category: "HARDWARE", keywords: ["cooling", "fridge", "temperature", "ac", "frost"] },
  { name: "auto_fix_high", label: "Specialty Tools", category: "HARDWARE", keywords: ["magic", "custom", "special", "finish"] },

  // --- RETAIL & COMMERCE ---
  { name: "storefront", label: "Storefront / Retail", category: "COMMERCE", keywords: ["shop", "store", "market", "outlet"] },
  { name: "store", label: "Store Outlet", category: "COMMERCE", keywords: ["shop", "branch", "pos"] },
  { name: "point_of_sale", label: "POS Terminal", category: "COMMERCE", keywords: ["checkout", "cashier", "register"] },
  { name: "shopping_cart", label: "Shopping Cart", category: "COMMERCE", keywords: ["cart", "buy", "order", "basket"] },
  { name: "local_grocery_store", label: "Grocery / Market", category: "COMMERCE", keywords: ["grocery", "supermarket", "food"] },
  { name: "receipt", label: "Receipt / Invoice", category: "COMMERCE", keywords: ["bill", "paper", "transaction"] },
  { name: "receipt_long", label: "Detailed Bill", category: "COMMERCE", keywords: ["statement", "invoice", "record"] },
  { name: "payments", label: "Cash & Payments", category: "COMMERCE", keywords: ["money", "currency", "cash", "tender"] },
  { name: "credit_card", label: "Cards & Digital Pay", category: "COMMERCE", keywords: ["visa", "mastercard", "debit", "swipe"] },
  { name: "account_balance_wallet", label: "Wallet / Accounts", category: "COMMERCE", keywords: ["wallet", "funds", "balance"] },
  { name: "account_balance", label: "Bank / Finance", category: "COMMERCE", keywords: ["bank", "treasury", "institution"] },
  { name: "qr_code_2", label: "QR Payment", category: "COMMERCE", keywords: ["scan", "qr", "barcode", "mobile pay"] },
  { name: "barcode", label: "Barcode / SKU", category: "COMMERCE", keywords: ["code", "scan", "product", "sku"] },
  { name: "barcode_scanner", label: "Barcode Scanner", category: "COMMERCE", keywords: ["laser", "scanner", "pos"] },

  // --- INVENTORY & STORAGE ---
  { name: "inventory_2", label: "Product Box", category: "LOGISTICS", keywords: ["package", "item", "stock", "parcel"] },
  { name: "warehouse", label: "Warehouse / Depot", category: "LOGISTICS", keywords: ["storage", "depot", "godown", "hub"] },
  { name: "shelves", label: "Racks & Shelves", category: "LOGISTICS", keywords: ["racks", "storage", "aisle", "display"] },
  { name: "layers", label: "Layers & Materials", category: "LOGISTICS", keywords: ["sheets", "foam", "plywood", "stack"] },
  { name: "category", label: "General Category", category: "LOGISTICS", keywords: ["group", "class", "catalog", "type"] },
  { name: "widgets", label: "Parts & Components", category: "LOGISTICS", keywords: ["components", "items", "parts", "accessories"] },
  { name: "dashboard_customize", label: "Custom Catalog", category: "LOGISTICS", keywords: ["custom", "catalog", "assortment"] },

  // --- BUILDING, OFFICE & TECH ---
  { name: "home", label: "Home & Sanitary", category: "BUILDING", keywords: ["house", "residential", "domestic", "interior"] },
  { name: "devices", label: "Devices & Screens", category: "BUILDING", keywords: ["hardware", "computer", "tech", "electronics"] },
  { name: "smartphone", label: "Mobile Phones", category: "BUILDING", keywords: ["mobile", "cell", "handset"] },
  { name: "keyboard", label: "Input & Hardware", category: "BUILDING", keywords: ["keyboard", "keys", "computer"] },
  { name: "print", label: "Printers & Office", category: "BUILDING", keywords: ["paper", "print", "document"] },
  { name: "folder", label: "Folders & Docs", category: "BUILDING", keywords: ["directory", "files", "archive"] },
  { name: "description", label: "Specifications", category: "BUILDING", keywords: ["spec", "datasheet", "contract", "notes"] },
  { name: "hard_drive", label: "Servers & Tech", category: "BUILDING", keywords: ["server", "storage", "disk"] },
  { name: "usb", label: "Cables & Connectors", category: "BUILDING", keywords: ["wire", "plug", "accessory"] },
  { name: "checkroom", label: "Apparel & Safety Gear", category: "BUILDING", keywords: ["clothes", "uniform", "gear", "ppe"] },
  { name: "medication", label: "First Aid & Chemical", category: "BUILDING", keywords: ["medical", "health", "chemical", "safety"] },

  // --- SYSTEM & TAGS ---
  { name: "tag", label: "Product Tag", category: "SYSTEM", keywords: ["label", "badge", "mark", "chip"] },
  { name: "hash", label: "Number / Hash", category: "SYSTEM", keywords: ["number", "index", "code"] },
  { name: "shield", label: "Guaranteed / Warranted", category: "SYSTEM", keywords: ["security", "warranty", "protection"] },
  { name: "analytics", label: "Analytics & Trends", category: "SYSTEM", keywords: ["charts", "reports", "insights"] },
  { name: "schedule", label: "Time & Schedule", category: "SYSTEM", keywords: ["clock", "duration", "hours"] },
  { name: "location_on", label: "Aisle / Location", category: "SYSTEM", keywords: ["pin", "aisle", "rack", "bin", "shelf"] },
  { name: "settings", label: "System Configuration", category: "SYSTEM", keywords: ["setup", "options", "admin"] },
  { name: "database", label: "Database / Storage", category: "SYSTEM", keywords: ["data", "records", "sql"] },
  { name: "notifications", label: "Alerts & Warnings", category: "SYSTEM", keywords: ["bell", "notice", "flag"] },
  { name: "history", label: "Audit & History", category: "SYSTEM", keywords: ["trail", "logs", "timeline"] },
];

export const DEFAULT_CATEGORY_ICON = "category";

