import { describe, it, expect } from "vitest";
import { sanitizeLogMetadata } from "../modules/logs/log-sanitizer";
import { formatLocalIsoTimestamp, getLocalDateString } from "../common/local-date";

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

  it("formats local date and timestamp without UTC Z suffix", () => {
    const sample = new Date(2026, 11, 23, 1, 15, 30);
    expect(getLocalDateString(sample)).toBe("2026-12-23");
    const ts = formatLocalIsoTimestamp(sample);
    expect(ts.startsWith("2026-12-23T01:15:30")).toBe(true);
    expect(ts.endsWith("Z")).toBe(false);
  });
});
