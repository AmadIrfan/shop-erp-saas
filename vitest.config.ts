import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: [
      { find: "@/components/ui", replacement: path.resolve(__dirname, "apps/crm-ui/src/components") },
      { find: "@shops/crm-ui", replacement: path.resolve(__dirname, "apps/crm-ui/src/index.ts") },
      { find: "@/database", replacement: path.resolve(__dirname, "apps/crm-backend/src/database") },
      { find: "@/common", replacement: path.resolve(__dirname, "apps/crm-backend/src/common") },
      { find: "@/lib", replacement: path.resolve(__dirname, "apps/crm-frontend/lib") },
      { find: "@/features", replacement: path.resolve(__dirname, "apps/crm-frontend/features") },
    ],
  },
  test: {
    environment: "node",
    include: [
      "apps/crm-backend/src/__tests__/**/*.spec.ts",
      "apps/crm-frontend/**/__tests__/**/*.spec.ts",
      "apps/crm-frontend/**/__tests__/**/*.spec.tsx",
    ],
  },
});
