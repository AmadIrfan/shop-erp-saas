import { describe, it, expect } from "vitest";
import { sanitizeLogMetadata } from "../modules/logs/log-sanitizer";

describe("System Logs Metadata Sanitizer", () => {
  it("redacts sensitive credential and token fields recursively", () => {
    const input = {
      email: "admin@shop.pk",
      password: "super-secret-password",
      nested: {
        accessToken: "jwt-12345",
        apiKey: "key-abc",
        note: "safe-value",
      },
    };
    const sanitized = sanitizeLogMetadata(input);
    expect(sanitized).toEqual({
      email: "admin@shop.pk",
      password: "[REDACTED]",
      nested: {
        accessToken: "[REDACTED]",
        apiKey: "[REDACTED]",
        note: "safe-value",
      },
    });
  });

  it("truncates overly long string payloads", () => {
    const longText = "x".repeat(2000);
    const sanitized = sanitizeLogMetadata({ payload: longText });
    expect(typeof sanitized?.payload).toBe("string");
    expect((sanitized?.payload as string).endsWith("...[truncated]")).toBe(true);
  });
});
