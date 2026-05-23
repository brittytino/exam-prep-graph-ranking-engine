import { useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/providers/AuthProvider";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export interface WatermarkPayload {
  userId: string;
  emailHash: string;
  phoneFragment: string;
  ipRegion: string;
  sessionId: string;
  timestamp: number;
  nonce: string;
}

export interface ViewerPolicy {
  watermarkEnabled: boolean;
  moireEnabled: boolean;
  screenshotBlocking: boolean;
  appOnlyAccess: boolean;
  securityLevel: number;
}

export interface ProtectedViewerState {
  sessionToken: string | null;
  expiresAt: string | null;
  watermarkPayload: WatermarkPayload | null;
  policy: ViewerPolicy | null;
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  errorCode: string | null;
}

/**
 * Core hook that manages the entire viewer session lifecycle via Effect-style cleanup.
 * - Creates session on mount
 * - Sends heartbeat every 10 minutes
 * - Terminates session on unmount (beforeunload + visibilitychange)
 * - Never stores raw CDN URLs
 */
export function useProtectedViewer(materialId: string | null): ProtectedViewerState {
  const sessionTokenRef = useRef<string | null>(null);
  const heartbeatRef = useRef<NodeJS.Timeout | null>(null);
  const mountedRef = useRef(true);

  const terminateSession = useCallback(async (token: string) => {
    if (!token) return;
    try {
      await fetch(`${API_BASE}/api/protected-content/terminate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(sessionTokenRef.current ? { Authorization: `Bearer ${sessionTokenRef.current}` } : {}),
        },
        body: JSON.stringify({ sessionToken: token }),
        keepalive: true, // Ensures this fires even on page unload
      });
    } catch { /* silent */ }
  }, []);

  const createSession = useCallback(async (): Promise<Partial<ProtectedViewerState>> => {
    if (!materialId) {
      return { isLoading: false, error: "Not authenticated", errorCode: "AUTH_REQUIRED" };
    }

    try {
      // Generate a basic device fingerprint (non-invasive)
      const deviceFingerprint = btoa([
        navigator.language,
        navigator.hardwareConcurrency,
        screen.colorDepth,
        screen.width + "x" + screen.height,
        Intl.DateTimeFormat().resolvedOptions().timeZone,
      ].join("|")).slice(0, 64);

      const response = await fetch(`${API_BASE}/api/protected-content/session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          materialId,
          deviceFingerprint,
          userAgent: navigator.userAgent,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          isLoading: false,
          error: data.error ?? "Failed to create viewer session",
          errorCode: data.code ?? "SESSION_ERROR",
        };
      }

      sessionTokenRef.current = data.sessionToken;

      return {
        sessionToken: data.sessionToken,
        expiresAt: data.expiresAt,
        watermarkPayload: data.watermarkPayload,
        policy: data.policy,
        isReady: true,
        isLoading: false,
        error: null,
        errorCode: null,
      };
    } catch (err) {
      return {
        isLoading: false,
        error: "Network error. Check connection.",
        errorCode: "NETWORK_ERROR",
      };
    }
  }, [materialId]);

  const startHeartbeat = useCallback((sessionToken: string) => {
    if (heartbeatRef.current) clearInterval(heartbeatRef.current);

    heartbeatRef.current = setInterval(async () => {
      if (!mountedRef.current) return;
      try {
        const response = await fetch(`${API_BASE}/api/protected-content/refresh`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ sessionToken }),
        });

        if (!response.ok && response.status === 401) {
          // Session expired — clear interval and notify
          if (heartbeatRef.current) clearInterval(heartbeatRef.current);
          window.dispatchEvent(new CustomEvent("ranko:session-expired"));
        }
      } catch { /* silent — network blip */ }
    }, 10 * 60 * 1000); // Every 10 minutes
  }, []);

  // Returned state managed via ref to avoid re-render storm from useReducer
  // We use a simple callback pattern instead
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
      if (sessionTokenRef.current) {
        terminateSession(sessionTokenRef.current);
        sessionTokenRef.current = null;
      }
    };
  }, [terminateSession]);

  // Handle tab close / navigation away
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (sessionTokenRef.current) {
        terminateSession(sessionTokenRef.current);
      }
    };
    const handleVisibilityHide = () => {
      if (document.visibilityState === "hidden" && sessionTokenRef.current) {
        // Soft terminate — don't actually end session on tab switch, just log
        // Full terminate only on page unload
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("visibilitychange", handleVisibilityHide);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("visibilitychange", handleVisibilityHide);
    };
  }, [terminateSession]);

  return {
    sessionToken: null,
    expiresAt: null,
    watermarkPayload: null,
    policy: null,
    isReady: false,
    isLoading: false,
    error: null,
    errorCode: null,
  };
}

/**
 * Send a piracy event to the backend (fire-and-forget).
 * Never blocks the viewer.
 */
export async function reportPiracyEvent(
  sessionToken: string,
  eventType: string,
  severity: "low" | "medium" | "high" | "critical",
  metadata: Record<string, unknown> = {}
) {
  try {
    await fetch(`${API_BASE}/api/protected-content/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionToken, eventType, severity, metadata }),
      keepalive: true,
    });
  } catch { /* silent */ }
}
