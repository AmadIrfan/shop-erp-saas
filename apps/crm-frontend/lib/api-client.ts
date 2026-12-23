import { showToast } from "./toast";
import { getErrorMessage, handleClientError } from "./error-handler";

export type ApiResponse<T = void> =
  | ([T] extends [void]
      ? { success: true; message?: string }
      : { success: true; data: T; message?: string })
  | { success: false; error: string; code?: string };

export interface ApiCallOptions {
  loadingMessage?: string;
  successMessage?: string;
  toastId?: string;
  silent?: boolean;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL!;

const GRAPHQL_URL =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ||
  `${API_BASE_URL.replace(/\/api\/?$/, "")}/graphql`;

function reportClientLog(payload: {
  level: "ERROR" | "EXCEPTION";
  action: string;
  message: string;
  routePath?: string;
  statusCode?: number;
  stackTrace?: string | null;
}) {
  if (typeof window === "undefined") return;
  if (payload.routePath?.includes("/api/logs")) return;
  const base = API_BASE_URL.replace(/\/api\/?$/, "");
  void fetch(`${base}/api/logs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      source: "FRONTEND",
      routePath: payload.routePath || window.location.pathname,
    }),
  }).catch(() => {});
}

export const apiClient = {
  baseUrl: API_BASE_URL,

  async execute<T = void>(
    actionFn: () => Promise<ApiResponse<T>>,
    options: ApiCallOptions = {}
  ): Promise<ApiResponse<T>> {
    const { loadingMessage, successMessage, toastId, silent } = options;
    const isClient = typeof window !== "undefined";
    const activeToastId =
      toastId ??
      (isClient && loadingMessage && !silent
        ? `api-toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        : undefined);

    try {
      if (isClient && loadingMessage && !silent) {
        showToast.loading(loadingMessage, { id: activeToastId });
      }

      const response = await actionFn();

      if (response.success) {
        const msg = successMessage || response.message;
        if (isClient && !silent) {
          if (msg) {
            showToast.success(msg, { id: activeToastId });
          } else if (activeToastId !== undefined) {
            showToast.dismiss(activeToastId);
          }
        }
        return response;
      }

      if (isClient && !silent) {
        showToast.error(response.error, { id: activeToastId });
      }
      return response;
    } catch (err: unknown) {
      const errMsg = getErrorMessage(err, "Operation failed");
      reportClientLog({
        level: "EXCEPTION",
        action: "CLIENT_ACTION_EXCEPTION",
        message: errMsg,
        stackTrace: err instanceof Error ? err.stack || null : null,
      });
      if (isClient && !silent) {
        handleClientError(err, errMsg, activeToastId);
      }
      return { success: false, error: errMsg };
    }
  },

  async request<T = void>(
    path: string,
    init?: RequestInit,
    options: ApiCallOptions = {}
  ): Promise<ApiResponse<T>> {
    const { loadingMessage, successMessage, toastId, silent } = options;
    const isClient = typeof window !== "undefined";
    const activeToastId =
      toastId ??
      (isClient && loadingMessage && !silent
        ? `api-toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        : undefined);
    const url = path.startsWith("http") ? path : `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

    try {
      if (isClient && loadingMessage && !silent) {
        showToast.loading(loadingMessage, { id: activeToastId });
      }

      const res = await fetch(url, {
        headers: { "Content-Type": "application/json", ...init?.headers },
        ...init,
      });

      const body = (await res.json()) as ApiResponse<T>;

      if (res.ok && body.success) {
        const msg = successMessage || body.message;
        if (isClient && !silent) {
          if (msg) {
            showToast.success(msg, { id: activeToastId });
          } else if (activeToastId !== undefined) {
            showToast.dismiss(activeToastId);
          }
        }
        return body;
      }

      const errorText = !body.success ? body.error : `HTTP ${res.status}`;
      reportClientLog({
        level: res.status >= 500 ? "EXCEPTION" : "ERROR",
        action: `HTTP_${init?.method || "GET"}_ERROR`,
        message: errorText,
        routePath: url,
        statusCode: res.status,
      });
      if (isClient && !silent) {
        showToast.error(errorText, { id: activeToastId });
      }
      return { success: false, error: errorText };
    } catch (err: unknown) {
      const errMsg = getErrorMessage(err, "Network request failed");
      reportClientLog({
        level: "EXCEPTION",
        action: `HTTP_${init?.method || "GET"}_EXCEPTION`,
        message: errMsg,
        routePath: url,
        stackTrace: err instanceof Error ? err.stack || null : null,
      });
      if (isClient && !silent) {
        handleClientError(err, errMsg, activeToastId);
      }
      return { success: false, error: errMsg };
    }
  },

  async get<T = void>(path: string, options: ApiCallOptions = {}) {
    return this.request<T>(path, { method: "GET" }, options);
  },

  async post<T = void>(path: string, body?: unknown, options: ApiCallOptions = {}) {
    return this.request<T>(
      path,
      { method: "POST", body: body !== undefined ? JSON.stringify(body) : undefined },
      options
    );
  },

  async patch<T = void>(path: string, body?: unknown, options: ApiCallOptions = {}) {
    return this.request<T>(
      path,
      { method: "PATCH", body: body !== undefined ? JSON.stringify(body) : undefined },
      options
    );
  },

  async delete<T = void>(path: string, options: ApiCallOptions = {}) {
    return this.request<T>(path, { method: "DELETE" }, options);
  },

  async graphql<T = void>(
    query: string,
    variables?: Record<string, unknown>,
    options: ApiCallOptions = {}
  ): Promise<ApiResponse<T>> {
    const { loadingMessage, successMessage, toastId, silent } = options;
    const isClient = typeof window !== "undefined";

    try {
      if (isClient && loadingMessage && !silent) {
        showToast.loading(loadingMessage, { id: toastId });
      }

      const res = await fetch(GRAPHQL_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables }),
      });

      const body = (await res.json()) as {
        data?: T;
        errors?: Array<{ message?: string }>;
      };

      if (res.ok && !body.errors?.length && body.data !== undefined) {
        if (isClient && successMessage && !silent) {
          showToast.success(successMessage, { id: toastId });
        }
        return { success: true, data: body.data } as ApiResponse<T>;
      }

      const errorText = body.errors?.[0]?.message || `HTTP ${res.status}`;
      if (isClient && !silent) {
        showToast.error(errorText, { id: toastId });
      }
      return { success: false, error: errorText };
    } catch (err: unknown) {
      const errMsg = getErrorMessage(err, "GraphQL request failed");
      if (isClient && !silent) {
        handleClientError(err, errMsg, toastId);
      }
      return { success: false, error: errMsg };
    }
  },
};
