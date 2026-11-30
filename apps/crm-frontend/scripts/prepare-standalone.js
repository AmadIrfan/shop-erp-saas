const fs = require("fs");
const path = require("path");

const appDir = path.resolve(__dirname, "..");
const rootDir = path.resolve(appDir, "../..");
const standaloneAppDir = path.join(appDir, ".next", "standalone", "apps", "crm-frontend");

console.log("[Build] Preparing standalone assets for Electron packaging...");

// 1. Copy .next/static to .next/standalone/apps/crm-frontend/.next/static
const srcStatic = path.join(appDir, ".next", "static");
const destStatic = path.join(standaloneAppDir, ".next", "static");

if (fs.existsSync(srcStatic)) {
  fs.mkdirSync(destStatic, { recursive: true });
  fs.cpSync(srcStatic, destStatic, { recursive: true });
  console.log("[Build] Copied .next/static -> standalone/.next/static");
} else {
  console.warn("[Build] Warning: .next/static not found. Run 'next build' first.");
}

// 2. Copy public to .next/standalone/apps/crm-frontend/public
const srcPublic = path.join(appDir, "public");
const destPublic = path.join(standaloneAppDir, "public");

if (fs.existsSync(srcPublic)) {
  fs.mkdirSync(destPublic, { recursive: true });
  fs.cpSync(srcPublic, destPublic, { recursive: true });
  console.log("[Build] Copied public -> standalone/public");
}

// 3. Copy .env to .next/standalone/apps/crm-frontend/.env if present
const rootEnv = path.join(rootDir, ".env");
const destEnv = path.join(standaloneAppDir, ".env");
if (fs.existsSync(rootEnv)) {
  fs.copyFileSync(rootEnv, destEnv);
  console.log("[Build] Copied root .env -> standalone/.env");
}

console.log("[Build] Standalone assets successfully prepared!");
