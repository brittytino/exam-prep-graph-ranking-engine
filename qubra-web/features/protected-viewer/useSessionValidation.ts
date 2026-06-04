import { useEffect, useRef, useState, useCallback } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

interface SessionValidationState {
  isValid: boolean;
  isChecking: boolean;
  expiresAt: string | null;
}

/**
 * Periodic session validation hook.
 * - Pings backend every 60 seconds to confirm session is still valid
 * - Handles expired sessions with a re-auth prompt
 * - Implements exponential backoff on network failures
 * - Dispatches "qubra:session-expired" event on expiry
 */
export function useSessionValidation(params: {
  sessionToken: string | null;
  enabled: boolean;
}): SessionValidationState {
  const { sessionToken, enabled } = params;
  const [state, setState] = useState<SessionValidationState>({
    isValid: true,
    isChecking: false,
    expiresAt: null,
  });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const backoffRef = useRef(60000);

  const validateSession = useCallback(async () => {
    if (!sessionToken) return;

    setState(s => ({ ...s, isChecking: true }));

    try {
      const response = await fetch(`${API_BASE}/api/protected-content/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ sessionToken }),
      });

      if (response.status === 401) {
        setState({ isValid: false, isChecking: false, expiresAt: null });
        window.dispatchEvent(new CustomEvent("qubra:session-expired"));
        if (intervalRef.current) clearInterval(intervalRef.current);
        return;
      }

      if (response.ok) {
        const data = await response.json();
        backoffRef.current = 60000; // Reset backoff on success
        setState({ isValid: true, isChecking: false, expiresAt: data.expiresAt });
      } else {
        // Non-401 error — increase backoff
        backoffRef.current = Math.min(backoffRef.current * 2, 300000);
        setState(s => ({ ...s, isChecking: false }));
      }
    } catch {
      // Network error — increase backoff
      backoffRef.current = Math.min(backoffRef.current * 2, 300000);
      setState(s => ({ ...s, isChecking: false }));
    }
  }, [sessionToken]);

  useEffect(() => {
    if (!enabled || !sessionToken) return;

    // First validation after 60s
    intervalRef.current = setInterval(validateSession, backoffRef.current);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [enabled, sessionToken, validateSession]);

  // Listen for externally dispatched expiry event (from heartbeat hook)
  useEffect(() => {
    const handleExpired = () => {
      setState({ isValid: false, isChecking: false, expiresAt: null });
    };
    window.addEventListener("qubra:session-expired", handleExpired);
    return () => window.removeEventListener("qubra:session-expired", handleExpired);
  }, []);

  return state;
}
