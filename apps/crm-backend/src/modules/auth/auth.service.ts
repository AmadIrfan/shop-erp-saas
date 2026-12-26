import { Injectable, BadRequestException } from "@nestjs/common";
import { desc, eq } from "drizzle-orm";
import {
  db,
  users,
  hashPassword,
  verifyPassword,
  getUserByEmail,
  authenticateUser,
  resetPasswordWithPin,
  logAuditEvent,
} from "@/database";
import {
  AuthRateLimiter,
  checkIdentifierSchema,
  loginSchema,
  parseAuthPayload,
  resetPinSchema,
} from "./auth.security";

@Injectable()
export class AuthService {
  private readonly rateLimiter = new AuthRateLimiter(10, 5 * 60 * 1000);

  async checkIdentifier(payload: unknown) {
    const { identifier } = parseAuthPayload(checkIdentifierSchema, payload);
    const trimmed = identifier.toLowerCase();
    this.rateLimiter.assertAllowed(`check:${trimmed}`);

    const user = await getUserByEmail(trimmed);
    if (!user) {
      throw new BadRequestException("We cannot find an account with that email address");
    }
    return { exists: true, name: user.name };
  }

  async login(payload: unknown) {
    const { identifier, password } = parseAuthPayload(loginSchema, payload);
    const trimmed = identifier.toLowerCase();
    const rateKey = `login:${trimmed}`;
    this.rateLimiter.assertAllowed(rateKey);

    const result = await authenticateUser(trimmed, password);
    if (!result.success || !result.user) {
      throw new BadRequestException(result.error || "Incorrect password. Please try again.");
    }

    this.rateLimiter.reset(rateKey);
    await logAuditEvent("USER_LOGIN", result.user.email, "User signed in successfully");

    return {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      role: result.user.role,
    };
  }

  async resetPasswordWithPin(payload: unknown) {
    const { identifier, pinCode, newPassword } = parseAuthPayload(resetPinSchema, payload);
    const trimmed = identifier.toLowerCase();
    const rateKey = `reset:${trimmed}`;
    this.rateLimiter.assertAllowed(rateKey);

    const res = await resetPasswordWithPin(trimmed, pinCode, newPassword);
    if (!res.success) {
      throw new BadRequestException(res.error || "Failed to reset password.");
    }

    this.rateLimiter.reset(rateKey);
    await logAuditEvent("PASSWORD_RESET_PIN", trimmed, "Owner password reset via master PIN");
    return { reset: true };
  }

  async updateUserProfile(userId: string, name: string, pinCode?: string) {
    const trimmedName = name.trim();
    if (!trimmedName) throw new BadRequestException("Full name is required.");
    const updates: { name: string; pinCode?: string; updatedAt: Date } = {
      name: trimmedName,
      updatedAt: new Date(),
    };
    if (pinCode !== undefined && pinCode.trim()) updates.pinCode = hashPassword(pinCode.trim());
    const [updated] = await db.update(users).set(updates).where(eq(users.id, userId)).returning();
    if (!updated) throw new BadRequestException("User account not found.");
    return { id: updated.id, name: updated.name, email: updated.email, role: updated.role };
  }

  async getStoreUsers() {
    return await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  async createStoreUser(input: { name: string; email: string; password: string; role: string; pinCode?: string }) {
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();
    if (!name || !email || !input.password) throw new BadRequestException("Name, email, and password are required.");
    const existing = await getUserByEmail(email);
    if (existing) throw new BadRequestException(`An account with email "${email}" already exists.`);
    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash: hashPassword(input.password),
        pinCode: input.pinCode?.trim() ? hashPassword(input.pinCode.trim()) : null,
        role: input.role || "CASHIER",
      })
      .returning({ id: users.id, name: users.name, email: users.email, role: users.role, isActive: users.isActive, createdAt: users.createdAt });
    return created;
  }

  async toggleStoreUserStatus(id: string, isActive: boolean) {
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) throw new BadRequestException("User not found.");

    if (!isActive && target.role === "OWNER") {
      const activeOwners = await db.select({ id: users.id }).from(users).where(eq(users.role, "OWNER"));
      const otherActive = activeOwners.filter((o) => o.id !== id);
      if (otherActive.length === 0) {
        throw new BadRequestException("Cannot disable the last Owner account. Create another Owner first.");
      }
    }

    const [updated] = await db
      .update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({ id: users.id, name: users.name, email: users.email, role: users.role, isActive: users.isActive });
    return updated;
  }

  async verifyUserPin(userId: string, pinCode: string) {
    const trimmed = (pinCode || "").trim();
    if (!trimmed) throw new BadRequestException("POS PIN is required.");
    const rateKey = `pin:${userId}`;
    this.rateLimiter.assertAllowed(rateKey);

    const matches = (stored: string | null | undefined) =>
      Boolean(stored && (stored === trimmed || verifyPassword(stored, trimmed)));

    const [current] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (current && current.isActive && matches(current.pinCode)) {
      this.rateLimiter.reset(rateKey);
      return { unlocked: true, unlockedBy: current.name };
    }

    const owners = await db.select().from(users).where(eq(users.role, "OWNER"));
    const matchedOwner = owners.find((o) => o.isActive && matches(o.pinCode));
    if (matchedOwner) {
      this.rateLimiter.reset(rateKey);
      return { unlocked: true, unlockedBy: matchedOwner.name };
    }

    throw new BadRequestException("Invalid POS PIN. Please try again.");
  }
}
