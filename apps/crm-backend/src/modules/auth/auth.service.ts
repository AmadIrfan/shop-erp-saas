import { Injectable, BadRequestException } from "@nestjs/common";
import {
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
}
