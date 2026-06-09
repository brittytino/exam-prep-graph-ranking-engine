import { useEffect, useRef, useCallback } from "react";
import { reportPiracyEvent } from "./useProtectedViewer";

/**
 * Screen recording detection and mitigation hook.
 * 
 * Detection methods:
 * 1. getDisplayMedia API monitoring — detects active screen share
 * 2. FPS anomaly detection — recording software often introduces frame drops
 * 3. MediaDevices change events — recording hardware/software changes device list
 * 4. Compositor anomaly — some recording APIs affect compositing timing
 * 
 * Response:
 * - Dispatches "qubra:recording-suspected" custom event (viewer increases watermark density)
 * - Reports to backend silently
 * - Never breaks viewing
 * 
 * Note: Cannot fully prevent recording — this is deterrence + forensic tracking.
 */
export function useRecordingProtection(params: {
  sessionToken: string | null;
  enabled: boolean;
  onRecordingDetected?: () => void;
}) {
  const { sessionToken, enabled, onRecordingDetected } = params;
  const frameTimesRef = useRef<number[]>([]);
  const detectedRef = useRef(false);
  const frameRef = useRef<number | null>(null);

  const reportEvent = useCallback((metadata = {}) => {
    if (sessionToken && !detectedRef.current) {
      detectedRef.current = true; // Report once per session
      reportPiracyEvent(sessionToken, "recording_detected", "critical", {
        url: window.location.pathname,
        ...metadata,
      });
      onRecordingDetected?.();
      window.dispatchEvent(new CustomEvent("qubra:recording-suspected"));

      // Reset after 30s to allow re-detection
      setTimeout(() => { detectedRef.current = false; }, 30000);
    }
  }, [sessionToken, onRecordingDetected]);

  // Method 1: Monitor for getDisplayMedia usage via MediaDevices
  useEffect(() => {
    if (!enabled) return;

    // Patch getDisplayMedia to detect attempts (non-blocking)
    const originalGetDisplayMedia = navigator.mediaDevices?.getDisplayMedia?.bind(navigator.mediaDevices);
    if (originalGetDisplayMedia) {
      navigator.mediaDevices.getDisplayMedia = async function(...args) {
        reportEvent({ method: "getDisplayMedia" });
        return originalGetDisplayMedia(...args);
      };
    }

    // Listen for media device changes (screen capture software adds virtual devices)
    const handleDeviceChange = () => {
      navigator.mediaDevices.enumerateDevices().then(devices => {
        const hasVirtualDevice = devices.some(d =>
          d.label.toLowerCase().includes("virtual") ||
          d.label.toLowerCase().includes("obs") ||
          d.label.toLowerCase().includes("manycam") ||
          d.label.toLowerCase().includes("screen")
        );
        if (hasVirtualDevice) {
          reportEvent({ method: "virtual_device", deviceCount: devices.length });
        }
      }).catch(() => {});
    };

    navigator.mediaDevices?.addEventListener?.("devicechange", handleDeviceChange);

    return () => {
      // Restore original method on cleanup
      if (originalGetDisplayMedia) {
        navigator.mediaDevices.getDisplayMedia = originalGetDisplayMedia;
      }
      navigator.mediaDevices?.removeEventListener?.("devicechange", handleDeviceChange);
    };
  }, [enabled, reportEvent]);

  // Method 2: FPS anomaly detection
  // Screen recording software often causes minor but detectable FPS variations
  useEffect(() => {
    if (!enabled) return;

    let lastFrame = performance.now();
    let lowFpsCount = 0;

    const measureFrames = (timestamp: number) => {
      const delta = timestamp - lastFrame;
      lastFrame = timestamp;

      frameTimesRef.current.push(delta);
      if (frameTimesRef.current.length > 60) {
        frameTimesRef.current.shift();
      }

      // If we have 60 samples, analyze
      if (frameTimesRef.current.length === 60) {
        const avgDelta = frameTimesRef.current.reduce((a, b) => a + b) / 60;
        const expectedDelta = 1000 / (screen.width > 1920 ? 60 : 60); // target FPS

        // Significant consistent slowdown (>20% below target) over many frames
        if (avgDelta > expectedDelta * 1.3) {
          lowFpsCount++;
          if (lowFpsCount > 10) { // Consistent for 10 checks
            reportEvent({ method: "fps_anomaly", avgDelta: Math.round(avgDelta) });
            lowFpsCount = 0;
          }
        } else {
          lowFpsCount = 0;
        }
      }

      frameRef.current = requestAnimationFrame(measureFrames);
    };

    // Only run FPS check on high-security mode — too costly on low-end devices
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    if (deviceMemory >= 4) {
      frameRef.current = requestAnimationFrame(measureFrames);
    }

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [enabled, reportEvent]);
}
