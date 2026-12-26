import type { TourId, TourStep } from "../types";

export const APP_TOURS: Record<TourId, TourStep[]> = {
  dashboard: [
    {
      target: "dashboard-search",
      title: "Quick Command & Search",
      description: "Search products, invoices, or jump directly to any module from here.",
      hotkey: "Ctrl+K",
    },
    {
      target: "dashboard-grid",
      title: "Live Bento Metro Grid",
      description: "Every tile shows real-time store metrics and keyboard shortcuts. Click any tile to open it.",
    },
    {
      target: "dashboard-customize",
      title: "Reorder & Resize Widgets",
      description: "Customize which tiles appear on your dashboard and resize any widget (1×1, 2×2, 4×4).",
    },
  ],
  pos: [
    {
      target: "pos-carts",
      title: "Multi-Cart Tabs",
      description: "Run up to 3 customer carts simultaneously—pause one customer and bill the next in 1 click.",
    },
    {
      target: "pos-search",
      title: "Barcode & Product Search",
      description: "Scan a barcode or type a SKU/name to add items straight into the active cart.",
      hotkey: "Alt+S / Ctrl+K",
    },
    {
      target: "pos-finalize",
      title: "Checkout, Partial Pay & Print",
      description: "Accept split tenders, partial credit payments, tag a Carpenter/Contractor, and print silently.",
      hotkey: "Ctrl+S",
    },
  ],
  customers: [
    {
      target: "customers-add",
      title: "Add Customer or Tradesperson",
      description: "Create customer profiles with photos, credit limits, or tag them as a Carpenter / Contractor.",
    },
    {
      target: "customers-segments",
      title: "Smart Segments & Filters",
      description: "Instantly filter by Pending Balance, Over Limit, VIP & Wholesale, or Inactive customers.",
    },
  ],
  fulfillment: [
    {
      target: "fulfillment-stages",
      title: "All Active & Stage Queues",
      description: "View all non-archived orders in All Active, or filter by To Collect, Collecting, Ready, or Delivered.",
    },
    {
      target: "fulfillment-orders",
      title: "1-Click Mark Delivered & Collect",
      description: "Check off picked items, collect Pay-on-Delivery cash, or mark any order Delivered directly.",
    },
  ],
};
