import { z } from "zod";
// Using BASE_URL defined below

export const BASE_URL =
  typeof window !== "undefined"
    ? process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
    : process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly errorCode: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class ValidationError extends Error {
  constructor(public readonly zodError: z.ZodError) {
    super("API response failed schema validation");
    this.name = "ValidationError";
  }
}

interface FetchOptions extends RequestInit {
  timeoutMs?: number;
}

export async function fetchApi<T>(
  path: string,
  schema: z.ZodType<T>,
  options: FetchOptions = {}
): Promise<T> {
  const { timeoutMs = 15000, ...fetchOptions } = options;
  const url = `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const isMobile = typeof window !== "undefined" && process.env.NEXT_PUBLIC_IS_MOBILE === "true";
  if (isMobile) {
    try {
      const { Storage } = await import("../storage");
      const token = await Storage.get("rk_session_token");
      if (token) {
        defaultHeaders["Authorization"] = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn("Storage not available yet", e);
    }
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: fetchOptions.signal || controller.signal,
      credentials: isMobile ? "omit" : "include", // Important for rk_session cookie
      headers: {
        ...defaultHeaders,
        ...fetchOptions.headers,
      },
    });

    clearTimeout(id);

    if (response.status === 401 && typeof window !== "undefined") {
      if (isMobile) {
        const { Storage } = await import("../storage");
        await Storage.remove("rk_session_token");
      }
      // Basic 401 interceptor - emit an event or handle redirect
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");

    let data;
    if (isJson) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text };
    }

    if (!response.ok) {
      const message = data?.error?.message || data?.error || data?.message || "API Request Failed";
      const errorCode = data?.error?.code || "UNKNOWN_ERROR";
      const details = data?.error?.details;
      throw new ApiError(response.status, errorCode, message, details);
    }

    // Backend standardized response shape: { data: T } or { ...T }
    // Let's check if there is a wrapper
    const payload = data?.data !== undefined ? data.data : data;

    // Validate using Zod
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      console.error("[API Validation Error]", path, parsed.error);
      throw new ValidationError(parsed.error);
    }

    return parsed.data;
  } catch (error) {
    clearTimeout(id);
    if (error instanceof ApiError || error instanceof ValidationError) {
      throw error;
    }
    if ((error as Error).name === "AbortError") {
      throw new Error(`Request timeout to ${path}`);
    }
    throw new Error(`Network error: ${(error as Error).message}`);
  }
}
