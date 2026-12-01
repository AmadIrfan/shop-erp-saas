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
  CATEGORIES: "/categories",
  UNITS: "/units",
  STORES: "/stores",
  SETTINGS: "/settings",
  SHORTCUTS: "/shortcuts",
  SYSTEM: "/system",
  CATEGORY_DETAILS: (id: string) => `/categories/${id}`,
  PRODUCT_DETAILS: (id: string) => `/products/${id}`,
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

