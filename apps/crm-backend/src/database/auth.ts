import * as crypto from "crypto";
import { db } from "./index";
import { users, type User } from "./schema/users";
import { eq } from "drizzle-orm";

const PBKDF2_ITERATIONS = 100000;
const PBKDF2_KEYLEN = 64;
const PBKDF2_DIGEST = "sha512";

/**
 * Derives a secure cryptographic hash using PBKDF2 with a 16-byte random salt.
 * Format: `saltHex:derivedKeyHex`
 */
export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.pbkdf2Sync(
    plain,
    salt,
    PBKDF2_ITERATIONS,
    PBKDF2_KEYLEN,
    PBKDF2_DIGEST
  );
  return `${salt}:${derivedKey.toString("hex")}`;
}

/**
 * Verifies a plain password or PIN against a stored PBKDF2 salt:hash using constant-time comparison.
 * Supports timing-safe migration from legacy SHA-256 hashes.
 */
export function verifyPassword(
  storedHash: string | null | undefined,
  plain: string
): boolean {
  if (!storedHash) return false;

  // Modern PBKDF2 format: salt:hash
  if (storedHash.includes(":")) {
    const [salt, expectedHash] = storedHash.split(":");
    if (!salt || !expectedHash) return false;

    const actualKey = crypto.pbkdf2Sync(
      plain,
      salt,
      PBKDF2_ITERATIONS,
      PBKDF2_KEYLEN,
      PBKDF2_DIGEST
    );

    const actualBuffer = Buffer.from(actualKey.toString("hex"), "hex");
    const expectedBuffer = Buffer.from(expectedHash, "hex");

    if (actualBuffer.length !== expectedBuffer.length) return false;
    return crypto.timingSafeEqual(actualBuffer, expectedBuffer);
  }

  // Legacy SHA-256 fallback with constant-time equality check
  try {
    const legacyHash = crypto.createHash("sha256").update(plain).digest("hex");
    const legacyBuffer = Buffer.from(legacyHash, "hex");
    const storedBuffer = Buffer.from(storedHash, "hex");

    if (storedBuffer.length !== legacyBuffer.length) return false;
    return crypto.timingSafeEqual(storedBuffer, legacyBuffer);
  } catch {
    return false;
  }
}

/**
 * Finds an active user by email address.
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const normalized = email.trim().toLowerCase();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, normalized))
      .limit(1);

    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    console.error("Database getUserByEmail error:", error);
    return null;
  }
}

/**
 * Registers a new user account in PostgreSQL.
 */
export async function createAccountUser(data: {
  name: string;
  email: string;
  password?: string;
  pinCode?: string;
  role?: string;
}): Promise<User> {
  const normalizedEmail = data.email.trim().toLowerCase();
  const passwordHash = data.password ? hashPassword(data.password) : null;

  const [created] = await db
    .insert(users)
    .values({
      name: data.name.trim(),
      email: normalizedEmail,
      passwordHash,
      pinCode: data.pinCode || null,
      role: data.role || "CASHIER",
      isActive: true,
    })
    .returning();

  return created;
}

/**
 * Updates a user's password in PostgreSQL.
 */
export async function resetUserPassword(
  email: string,
  newPassword: string
): Promise<boolean> {
  try {
    const normalized = email.trim().toLowerCase();
    const hash = hashPassword(newPassword);

    const result = await db
      .update(users)
      .set({ passwordHash: hash })
      .where(eq(users.email, normalized))
      .returning();

    return result.length > 0;
  } catch (error) {
    console.error("Database resetUserPassword error:", error);
    return false;
  }
}

/**
 * Authenticates user credentials against the local PostgreSQL database.
 */
export async function authenticateUser(
  email: string,
  plainPassword: string
): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const user = await getUserByEmail(email);

    if (!user) {
      return { success: false, error: "No account found with this email." };
    }

    if (!user.isActive) {
      return { success: false, error: "This account has been deactivated." };
    }

    const isValid = verifyPassword(user.passwordHash, plainPassword);
    if (!isValid) {
      return { success: false, error: "Incorrect password. Please try again." };
    }

    return { success: true, user };
  } catch (error) {
    console.error("authenticateUser error:", error);
    return { success: false, error: "Authentication service error." };
  }
}

/**
 * Resets user password by verifying the offline 4-digit Master PIN.
 */
export async function resetPasswordWithPin(
  email: string,
  pinCode: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getUserByEmail(email);
    if (!user) return { success: false, error: "No account found with this email." };
    if (!user.isActive) return { success: false, error: "This account has been deactivated." };
    if (!user.pinCode || user.pinCode !== pinCode.trim()) {
      return { success: false, error: "Invalid Master PIN. Please check your 4-digit PIN." };
    }

    const hash = hashPassword(newPassword);
    await db.update(users).set({ passwordHash: hash }).where(eq(users.id, user.id));
    return { success: true };
  } catch (error) {
    console.error("Database resetPasswordWithPin error:", error);
    return { success: false, error: "Failed to reset password." };
  }
}


