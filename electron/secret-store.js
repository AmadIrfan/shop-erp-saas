const fs = require("fs");
const path = require("path");
const { safeStorage } = require("electron");

const SECRET_KEYS = [
  "DATABASE_URL",
  "SUPABASE_ANON_KEY",
  "BACKUP_ENCRYPTION_KEY",
  "SMTP_PASS",
  "SMS_GATEWAY_API_KEY",
];

function parseEnvFile(content) {
  const result = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

function scrubEnvFileSecrets(envPath) {
  try {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    const scrubbed = lines.map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx <= 0) return line;
      const key = trimmed.slice(0, eqIdx).trim();
      return SECRET_KEYS.includes(key) ? `${key}=` : line;
    });
    fs.writeFileSync(envPath, scrubbed.join("\n"), "utf8");
  } catch {
    // Non-fatal if install directory is read-only for standard users
  }
}

/**
 * Encrypts sensitive backend credentials into ShopPOS_Data/.secrets.enc using
 * Windows DPAPI (Electron safeStorage) and returns the decrypted key/value map.
 */
function loadProtectedBackendEnv(app, backendDir, appDataDir) {
  if (!app.isPackaged) return {};

  const secretsFile = path.join(appDataDir, ".secrets.enc");
  const envFile = path.join(backendDir, ".env");

  try {
    if (!safeStorage.isEncryptionAvailable()) return {};

    if (fs.existsSync(secretsFile)) {
      const cipherBuf = fs.readFileSync(secretsFile);
      const plainJson = safeStorage.decryptString(cipherBuf);
      return JSON.parse(plainJson);
    }

    if (fs.existsSync(envFile)) {
      const parsed = parseEnvFile(fs.readFileSync(envFile, "utf8"));
      const secrets = {};
      for (const key of SECRET_KEYS) {
        if (parsed[key]) secrets[key] = parsed[key];
      }
      if (Object.keys(secrets).length > 0) {
        fs.mkdirSync(appDataDir, { recursive: true });
        const encrypted = safeStorage.encryptString(JSON.stringify(secrets));
        fs.writeFileSync(secretsFile, encrypted);
        scrubEnvFileSecrets(envFile);
        return secrets;
      }
    }
  } catch (err) {
    console.warn("[Security] DPAPI secret store fallback:", err instanceof Error ? err.message : String(err));
  }

  return {};
}

module.exports = { loadProtectedBackendEnv };
