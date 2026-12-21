import { describe, it, expect, vi, beforeEach } from "vitest";
import { INITIAL_KEYBOARD_SHORTCUTS } from "../../../crm-backend/src/database/shortcut-seeds";

const mockShowToast = {
  loading: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  dismiss: vi.fn(),
  info: vi.fn(),
  warning: vi.fn(),
};

vi.mock("../toast", () => ({ showToast: mockShowToast }));

describe("Regression Tests: Toast Lifecycle & All System Shortcuts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (globalThis as unknown as { window?: unknown }).window = {};
    process.env.NEXT_PUBLIC_API_URL = "http://127.0.0.1:4000/api";
  });

  it("reuses the same generated toastId for loading -> success when caller omits toastId", async () => {
    const { apiClient } = await import("../api-client");
    await apiClient.execute(async () => ({ success: true }), {
      loadingMessage: "Saving print settings...",
      successMessage: "Print settings updated in DB",
    });

    expect(mockShowToast.loading).toHaveBeenCalledTimes(1);
    expect(mockShowToast.success).toHaveBeenCalledTimes(1);
    const loadingId = mockShowToast.loading.mock.calls[0]?.[1]?.id;
    const successId = mockShowToast.success.mock.calls[0]?.[1]?.id;
    expect(loadingId).toBeDefined();
    expect(successId).toBe(loadingId);
  });

  it("dismisses loading toast if operation succeeds without a successMessage", async () => {
    const { apiClient } = await import("../api-client");
    await apiClient.execute(async () => ({ success: true }), {
      loadingMessage: "Processing...",
    });

    const loadingId = mockShowToast.loading.mock.calls[0]?.[1]?.id;
    expect(mockShowToast.dismiss).toHaveBeenCalledWith(loadingId);
  });

  it("ensures all 43 system keyboard shortcuts have unique actionCodes", () => {
    expect(INITIAL_KEYBOARD_SHORTCUTS.length).toBeGreaterThanOrEqual(40);
    const codes = new Set(INITIAL_KEYBOARD_SHORTCUTS.map((s) => s.actionCode));
    expect(codes.size).toBe(INITIAL_KEYBOARD_SHORTCUTS.length);
  });
});
