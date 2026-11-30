import { showToast } from "./toast";
import type { ApiResponse } from "./api-client";

export type { ApiResponse };

/**
 * Standard discriminated union return type for all Server Actions and API calls.
 */
export type ServerActionResult<T = void> = ApiResponse<T>;

/**
 * Safely extracts a readable error message from an unknown thrown value without using 'any'.
 */
export function getErrorMessage(error: unknown, fallback = "An unexpected error occurred"): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }
  return fallback;
}

/**
 * Client-side error handler that logs the error and triggers a Sonner error toast.
 */
export function handleClientError(
  error: unknown,
  fallbackMessage = "Operation failed. Please try again.",
  toastId?: string
): string {
  const message = getErrorMessage(error, fallbackMessage);
  console.error("[Client Error Caught]:", error);

  showToast.error(message, {
    id: toastId || "error-toast",
    description: "Please check your input or connection.",
  });

  return message;
}

/**
 * Server-side error handler for Server Actions that returns a standardized error payload.
 */
export function handleServerError(
  error: unknown,
  contextMessage = "Database operation failed"
): { success: false; error: string } {
  const rawMessage = getErrorMessage(error, contextMessage);
  console.error(`[Server Action Error] ${contextMessage}:`, error);

  // In production, sanitize internal database error signatures to prevent info leakage (OWASP A04/A05)
  const isProd = process.env.NODE_ENV === "production";
  const isInternalLeak =
    rawMessage.includes("ECONNREFUSED") ||
    rawMessage.includes("password authentication failed") ||
    rawMessage.includes('relation "') ||
    rawMessage.includes("syntax error at or near") ||
    rawMessage.includes('column "');

  const safeMessage = isProd && isInternalLeak
    ? "A database service error occurred. Please check configuration."
    : rawMessage;

  return {
    success: false,
    error: safeMessage,
  };
}
