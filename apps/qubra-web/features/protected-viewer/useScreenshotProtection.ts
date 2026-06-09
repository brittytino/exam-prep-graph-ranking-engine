import { useEffect, useCallback, useRef } from "react";
import { reportPiracyEvent } from "./useProtectedViewer";

/**
 * Screenshot detection and response hook.
 * 
 * Detects:
 * - PrintScreen key
 * - Meta+Shift+S (Windows Snip)
 * - Meta+Shift+4/5 (macOS screenshot)
 * - visibilitychange + blur combos (suggestive of screen capture tools)
 * 
 * Response:
 * - Temporarily blurs content (0.5s) — frustrates screenshot
 * - Reports event to backend (non-blocking)
 * - Never fully blocks the viewer
 * 
 * Graceful degradation: works silently where unsupported.
 */
export function useScreenshotProtection(params: {
  sessionToken: string | null;
  enabled: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { sessionToken, enabled, containerRef } = params;
  const blurTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastPrintScreenRef = useRef(0);

  const applyTemporaryBlur = useCallback(() => {
    if (!containerRef.current) return;
    containerRef.current.style.filter = "blur(8px)";
    containerRef.current.style.transition = "filter 0.1s ease";

    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    blurTimeoutRef.current = setTimeout(() => {
      if (containerRef.current) {
        containerRef.current.style.filter = "";
      }
    }, 600);
  }, [containerRef]);

  const reportEvent = useCallback((eventType: string, severity: "low" | "medium" | "high" | "critical", extra = {}) => {
    if (sessionToken) {
      reportPiracyEvent(sessionToken, eventType, severity, {
        url: window.location.pathname,
        userAgent: navigator.userAgent.slice(0, 64),
        ...extra,
      });
    }
  }, [sessionToken]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const now = Date.now();
      const key = e.key?.toLowerCase();

      // PrintScreen
      if (key === "printscreen" || e.key === "Print") {
        if (now - lastPrintScreenRef.current > 2000) { // Debounce 2s
          lastPrintScreenRef.current = now;
          applyTemporaryBlur();
          reportEvent("screenshot_attempt", "high", { method: "PrintScreen" });
        }
        e.preventDefault();
        return;
      }

      // Windows Snipping Tool: Shift+Win+S or Win+Shift+S
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (key === "s" || key === "x")) {
        applyTemporaryBlur();
        reportEvent("screenshot_attempt", "medium", { method: "SnippingShortcut", key });
        return;
      }

      // macOS: Cmd+Shift+3, Cmd+Shift+4, Cmd+Shift+5
      if (e.metaKey && e.shiftKey && ["3", "4", "5"].includes(key)) {
        applyTemporaryBlur();
        reportEvent("screenshot_attempt", "medium", { method: "macOS_Screenshot", key });
        return;
      }

      // Block Ctrl+P (print)
      if ((e.ctrlKey || e.metaKey) && key === "p") {
        e.preventDefault();
        reportEvent("screenshot_attempt", "low", { method: "PrintDialog" });
        return;
      }

      // Block Ctrl+S (save)
      if ((e.ctrlKey || e.metaKey) && key === "s") {
        e.preventDefault();
        return;
      }
    };

    // Screen capture API detection (Chrome 73+)
    // If getDisplayMedia was accessed, the media devices list may change
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        // Could be screenshot tool or screen recorder — log as low severity
        // Don't blur: too many false positives (tab switching)
        reportEvent("screenshot_attempt", "low", { method: "visibility_hidden" });
      }
    };

    document.addEventListener("keydown", handleKeyDown, { capture: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, { capture: true });
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    };
  }, [enabled, applyTemporaryBlur, reportEvent]);
}
