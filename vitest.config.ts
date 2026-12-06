import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@/": `${path.resolve(__dirname, "apps/crm-backend/src")}/`,
      "@": path.resolve(__dirname, "apps/crm-frontend"),
    },
  },
  test: {
    environment: "node",
    include: [
      "apps/crm-backend/src/__tests__/**/*.spec.ts",
      "apps/crm-frontend/**/__tests__/**/*.spec.ts",
    ],
  },
});
