import * as fs from "fs";
import * as path from "path";

export type MediaFolder = "products" | "customers" | "store";

const ALLOWED_MEDIA_FOLDERS = new Set<MediaFolder>(["products", "customers", "store"]);

function ensureDir(dir: string): string {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getAppDataDir(): string {
  const configured = process.env.APP_DATA_DIR?.trim();
  const root = configured
    ? path.resolve(configured)
    : path.resolve(process.cwd(), "..", "..", "ShopPOS_Data");
  return ensureDir(root);
}

export function getMediaDir(folder: MediaFolder): string {
  if (!ALLOWED_MEDIA_FOLDERS.has(folder)) {
    throw new Error(`Invalid media folder "${folder}".`);
  }
  return ensureDir(path.join(getAppDataDir(), "media", folder));
}

export function getBackupsDir(): string {
  return ensureDir(path.join(getAppDataDir(), "backups"));
}

export function getWhatsappAuthDir(): string {
  const override = process.env.WHATSAPP_AUTH_DIR?.trim();
  if (override && path.isAbsolute(override)) return ensureDir(override);
  return ensureDir(path.join(getAppDataDir(), "auth", "whatsapp"));
}

export function getCloudAuthDir(): string {
  return ensureDir(path.join(getAppDataDir(), "auth", "cloud"));
}

export function getLogsDir(): string {
  return ensureDir(path.join(getAppDataDir(), "logs"));
}

export function resolveSafeMediaFile(folder: string, filename: string): string {
  if (!ALLOWED_MEDIA_FOLDERS.has(folder as MediaFolder)) {
    throw new Error("Invalid media folder.");
  }
  const safeName = path.basename(filename);
  if (!safeName || safeName !== filename || safeName.includes("..")) {
    throw new Error("Invalid media filename.");
  }
  const dir = getMediaDir(folder as MediaFolder);
  const fullPath = path.resolve(dir, safeName);
  if (!fullPath.startsWith(dir + path.sep) && fullPath !== dir) {
    throw new Error("Path traversal detected.");
  }
  return fullPath;
}
