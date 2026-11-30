import { BadRequestException, HttpException, HttpStatus } from "@nestjs/common";
import { z } from "zod";

export const checkIdentifierSchema = z.object({
  identifier: z.string().trim().min(3, "Email address is required").max(255),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Email address is required").max(255),
  password: z.string().min(1, "Password is required").max(256),
});

export const resetPinSchema = z.object({
  identifier: z.string().trim().min(3, "Email address is required").max(255),
  pinCode: z.string().trim().min(4, "Recovery PIN is required").max(32),
  newPassword: z.string().min(6, "New password must be at least 6 characters").max(256),
});

/** Validates unknown request payloads against a strict Zod schema. */
export function parseAuthPayload<T>(schema: z.ZodType<T>, payload: unknown): T {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const firstIssue = result.error.issues[0]?.message || "Invalid authentication payload";
    throw new BadRequestException(firstIssue);
  }
  return result.data;
}

/** Sliding-window in-memory rate limiter for authentication endpoints. */
export class AuthRateLimiter {
  private readonly attempts = new Map<string, number[]>();

  constructor(
    private readonly maxAttempts = 10,
    private readonly windowMs = 5 * 60 * 1000
  ) {}

  assertAllowed(key: string): void {
    const now = Date.now();
    const recent = (this.attempts.get(key) ?? []).filter((ts) => now - ts < this.windowMs);
    if (recent.length >= this.maxAttempts) {
      throw new HttpException(
        "Too many authentication attempts. Please wait a few minutes and try again.",
        HttpStatus.TOO_MANY_REQUESTS
      );
    }
    recent.push(now);
    this.attempts.set(key, recent);
  }

  reset(key: string): void {
    this.attempts.delete(key);
  }
}
