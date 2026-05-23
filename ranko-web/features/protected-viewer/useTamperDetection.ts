import { useEffect, useRef, useCallback } from "react";
import { reportPiracyEvent } from "./useProtectedViewer";

/**
 * Tamper detection hook.
 * 
 * Detects (silently — never blocks the viewer):
 * 1. DevTools open (window inner size anomaly)
 * 2. iframe embedding (window.self !== window.top)
 * 3. WebDriver / automation (navigator.webdriver)
 * 4. Headless browser signals (missing chrome, languages array)
 * 5. Automation tools (phantom, nightmare, puppeteer cues)
 * 
 * All detections are heuristic — false positives possible.
 * We log events without blocking to avoid disrupting legitimate users.
 */
export function useTamperDetection(params: {
  sessionToken: string | null;
  enabled: boolean;
}) {
  const { sessionToken, enabled } = params;
  const reportedRef = useRef<Set<string>>(new Set());

  const report = useCallback((type: string, severity: "low" | "medium" | "high" | "critical", meta = {}) => {
    if (!sessionToken || reportedRef.current.has(type)) return;
    reportedRef.current.add(type);
    reportPiracyEvent(sessionToken, "tamper_detected", severity, { type, ...meta });

    // Reset after 60s so persistent DevTools gets re-logged
    setTimeout(() => reportedRef.current.delete(type), 60000);
  }, [sessionToken]);

  // Check 1: iframe embedding
  useEffect(() => {
    if (!enabled) return;
    if (window.self !== window.top) {
      report("iframe_embed", "high", { src: document.referrer?.slice(0, 64) });
    }
  }, [enabled, report]);

  // Check 2: WebDriver / automation
  useEffect(() => {
    if (!enabled) return;
    if (navigator.webdriver) {
      report("webdriver", "critical", { webdriver: true });
    }
    // Phantom/Nightmare/Puppeteer markers
    const win = window as Window & { phantom?: unknown; _phantom?: unknown; callPhantom?: unknown };
    if (win.phantom || win._phantom || win.callPhantom) {
      report("phantom_browser", "critical");
    }
  }, [enabled, report]);

  // Check 3: Headless browser signals
  useEffect(() => {
    if (!enabled) return;
    const languages = navigator.languages;
    if (!languages || languages.length === 0) {
      report("headless_browser", "high", { reason: "no_languages" });
    }
    // Typical headless signature: plugins array empty
    if (navigator.plugins && navigator.plugins.length === 0) {
      // Could be privacy browser — low severity only
      report("no_plugins", "low", { reason: "empty_plugins" });
    }
  }, [enabled, report]);

  // Check 4: DevTools open detection (window dimension heuristic)
  useEffect(() => {
    if (!enabled) return;

    const THRESHOLD = 160; // DevTools dock takes at least 160px
    let devtoolsCheckCount = 0;

    const checkDevTools = () => {
      const widthDiff = window.outerWidth - window.innerWidth;
      const heightDiff = window.outerHeight - window.innerHeight;

      if (widthDiff > THRESHOLD || heightDiff > THRESHOLD) {
        devtoolsCheckCount++;
        if (devtoolsCheckCount >= 3) { // Consistent detection
          report("devtools_open", "medium", {
            widthDiff,
            heightDiff,
          });
        }
      } else {
        devtoolsCheckCount = 0;
      }
    };

    const interval = setInterval(checkDevTools, 3000);
    return () => clearInterval(interval);
  }, [enabled, report]);

  // Check 5: URL sharing prevention (copy of session URLs)
  useEffect(() => {
    if (!enabled || !sessionToken) return;

    const handleCopy = (e: ClipboardEvent) => {
      const selection = window.getSelection()?.toString() ?? "";
      if (selection.includes(sessionToken) || selection.includes("protected-content")) {
        report("url_share_attempt", "high", { partialContent: selection.slice(0, 20) });
      }
    };

    document.addEventListener("copy", handleCopy);
    return () => document.removeEventListener("copy", handleCopy);
  }, [enabled, sessionToken, report]);
}
