/**
 * Application Route Registry
 * Centralized strongly-typed route paths for navigation and redirection.
 */
export const ROUTES = {
  HOME: "/",
  SETUP: "/setup",
  LOGIN: "/login",
  FORGOT_PASSWORD: "/forgot-password",
  DASHBOARD: "/",
  POS: "/pos",
  ORDERS: "/orders",
  FULFILLMENT: "/fulfillment",
  PRODUCTS: "/products",
  LOW_STOCK: "/inventory/low-stock",
  REPORTS: "/reports",
  CUSTOMERS: "/customers",
  SUPPLIERS: "/suppliers",
  SUPPLIER_DETAILS: (id: string) => `/suppliers/${id}`,
  PURCHASES: "/purchases",
  CATEGORIES: "/categories",
  UNITS: "/units",
  STORES: "/stores",
  SETTINGS: "/settings",
  SETTINGS_TAXES: "/settings/taxes",
  SETTINGS_PAYMENTS: "/settings/payments",
  SETTINGS_TEMPLATES: "/settings/templates",
  SETTINGS_BACKUPS: "/settings/backups",
  SETTINGS_REPORT_SCHEDULE: "/settings/report-schedule",
  SETTINGS_LOGS: "/settings/logs",
  SETTINGS_LOG_DETAILS: (id: string) => `/settings/logs/${id}`,
  SHORTCUTS: "/shortcuts",
  SYSTEM: "/system",
  CATEGORY_DETAILS: (id: string) => `/categories/${id}`,
  PRODUCT_DETAILS: (id: string) => `/products/${id}`,
  CUSTOMER_DETAILS: (id: string) => `/customers/${id}`,
  ORDER_DETAILS: (id: string) => `/orders/${id}`,
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

