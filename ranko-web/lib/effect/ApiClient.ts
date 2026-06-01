import { Effect, Schema } from "effect";
import {
  ApiDecodeError,
  ApiRequestError,
  ApiStatusError,
  NetworkError,
  UnauthorizedError,
} from "./Errors";

export const API_BASE_URL =
  typeof window !== "undefined"
    ? process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
    : process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export interface FetchOptions extends RequestInit {
  timeoutMs?: number;
}

/**
 * Creates an Effect that performs a fetch request, validates the response,
 * and decodes it using the provided Schema.
 */
export const request = <A, I, R>(
  path: string,
  schema: Schema.Schema<A, I, R>,
  options: FetchOptions = {}
) => {
  return Effect.gen(function* () {
    const { timeoutMs = 15000, ...fetchOptions } = options;
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

    const defaultHeaders: Record<string, string> = {
      "Content-Type": "application/json",
    };

    const isMobile = typeof window !== "undefined" && process.env.NEXT_PUBLIC_IS_MOBILE === "true";
    if (isMobile) {
      try {
        const { Storage } = yield* Effect.tryPromise(() => import("../storage"));
        const token = yield* Effect.tryPromise(() => Storage.get("rk_session_token"));
        if (token) {
          defaultHeaders["Authorization"] = `Bearer ${token}`;
        }
      } catch (e) {
        console.warn("Storage not available yet", e);
      }
    }

    const response = yield* Effect.tryPromise({
      try: async (signal) => {
        return fetch(url, {
          ...fetchOptions,
          signal: fetchOptions.signal || signal,
          credentials: isMobile ? "omit" : "include",
          headers: {
            ...defaultHeaders,
            ...fetchOptions.headers,
          },
        });
      },
      catch: (error) => {
        if ((error as Error).name === "AbortError") {
          return new NetworkError({ message: `Request timeout`, path });
        }
        return new ApiRequestError({ cause: error, message: String(error), path });
      },
    }).pipe(Effect.timeout(`${timeoutMs} millis`));

    if (response.status === 401) {
      if (typeof window !== "undefined") {
        if (isMobile) {
          import("../storage").then(({ Storage }) => {
            Storage.remove("rk_session_token");
          });
        }
        window.dispatchEvent(new Event("auth:unauthorized"));
      }
      return yield* Effect.fail(new UnauthorizedError({ path }));
    }

    const isJson = response.headers.get("content-type")?.includes("application/json");
    const data = yield* Effect.tryPromise({
      try: () => (isJson ? response.json() : response.text().then((text) => ({ message: text }))),
      catch: (e) => new ApiRequestError({ cause: e, message: "Failed to parse response body", path }),
    });

    if (!response.ok) {
      const message = data?.error?.message || data?.error || data?.message || "API Request Failed";
      return yield* Effect.fail(
        new ApiStatusError({
          status: response.status,
          message: typeof message === "string" ? message : JSON.stringify(message),
          details: data?.error?.details,
          path,
        })
      );
    }

    const payload = data?.data !== undefined ? data.data : data;

    const decoded = yield* Schema.decodeUnknown(schema)(payload).pipe(
      Effect.mapError((error) => new ApiDecodeError({ error, path }))
    );

    return decoded;
  });
};
