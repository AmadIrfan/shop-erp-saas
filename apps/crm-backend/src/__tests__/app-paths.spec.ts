import { describe, it, expect, afterEach } from "vitest";
import * as os from "os";
import * as path from "path";
import * as fs from "fs";
import {
  getAppDataDir,
  getBackupsDir,
  getCloudAuthDir,
  getMediaDir,
  getWhatsappAuthDir,
  resolveSafeMediaFile,
} from "../common/app-paths";

describe("Central APP_DATA_DIR Path Resolution & Security", () => {
  const originalDir = process.env.APP_DATA_DIR;
  const tempRoot = path.join(os.tmpdir(), `shops-app-paths-test-${Date.now()}`);

  afterEach(() => {
    if (originalDir === undefined) delete process.env.APP_DATA_DIR;
    else process.env.APP_DATA_DIR = originalDir;
    if (fs.existsSync(tempRoot)) {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  });

  it("isolates media, backups, and auth folders under APP_DATA_DIR", () => {
    process.env.APP_DATA_DIR = tempRoot;
    expect(getAppDataDir()).toBe(path.resolve(tempRoot));
    expect(getMediaDir("products")).toBe(path.join(path.resolve(tempRoot), "media", "products"));
    expect(getMediaDir("customers")).toBe(path.join(path.resolve(tempRoot), "media", "customers"));
    expect(getBackupsDir()).toBe(path.join(path.resolve(tempRoot), "backups"));
    expect(getWhatsappAuthDir()).toBe(path.join(path.resolve(tempRoot), "auth", "whatsapp"));
    expect(getCloudAuthDir()).toBe(path.join(path.resolve(tempRoot), "auth", "cloud"));
  });

  it("blocks path traversal and invalid media folders", () => {
    process.env.APP_DATA_DIR = tempRoot;
    expect(() => resolveSafeMediaFile("products", "../secret.txt")).toThrow(/Invalid media filename/i);
    expect(() => resolveSafeMediaFile("unknown", "photo.png")).toThrow(/Invalid media folder/i);

    const safe = resolveSafeMediaFile("products", "item-123.webp");
    expect(safe).toBe(path.join(path.resolve(tempRoot), "media", "products", "item-123.webp"));
  });
});
