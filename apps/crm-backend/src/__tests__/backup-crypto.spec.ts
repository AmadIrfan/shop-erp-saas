import { describe, it, expect } from "vitest";
import { decryptBackupPayload, encryptBackupPayload } from "../modules/backups/backup-crypto";

describe("Backup AES-256-GCM Encryption & Protection", () => {
  it("encrypts and decrypts a backup JSON payload with the matching passphrase", () => {
    const sample = JSON.stringify({ version: "2.0", snapshotType: "INCREMENTAL", data: { orders: [{ id: "1" }] } });
    const envelope = encryptBackupPayload(sample, "my-secret-passphrase");
    expect(envelope.format).toBe("SHOPS_ENCRYPTED_BACKUP_V1");
    expect(envelope.algorithm).toBe("aes-256-gcm");
    expect(envelope.ciphertext).not.toContain("orders");

    const decrypted = decryptBackupPayload(JSON.stringify(envelope), "my-secret-passphrase");
    expect(JSON.parse(decrypted)).toEqual(JSON.parse(sample));
  });

  it("throws when decrypting with a wrong passphrase", () => {
    const envelope = encryptBackupPayload("{\"hello\":\"world\"}", "correct-pass");
    expect(() => decryptBackupPayload(JSON.stringify(envelope), "wrong-pass")).toThrow(/Decryption failed/i);
  });

  it("passes through unencrypted legacy JSON snapshots unchanged", () => {
    const plain = JSON.stringify({ store: { storeName: "Test Store" } });
    expect(decryptBackupPayload(plain)).toBe(plain);
  });
});
