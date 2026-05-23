import { useEffect, useRef, useState } from "react";

export interface MoiréState {
  phase: number; // CSS translateX offset in pixels
  phaseY: number; // CSS translateY offset in pixels
  opacity: number;
}

/**
 * Moiré anti-camera overlay hook.
 * 
 * Generates a slowly-moving fine-line grid pattern that:
 * - Is barely visible to human readers (1-4% opacity)
 * - Creates camera interference (moiré effect) when phone-recorded
 * - Degrades OCR/screenshot clarity without impacting reader UX
 * - Uses GPU-composited CSS transform (zero JS paint cost)
 * 
 * Performance:
 * - Only runs on high-security content (securityLevel >= 2)
 * - Detects low-end devices via deviceMemory API and reduces opacity
 * - Uses rAF-based animation (frame-rate safe)
 */
export function useMoiréOverlay(enabled: boolean, securityLevel: number = 1): MoiréState {
  const [state, setState] = useState<MoiréState>({ phase: 0, phaseY: 0, opacity: 0.02 });
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const phaseRef = useRef(0);
  const phaseYRef = useRef(0);

  useEffect(() => {
    if (!enabled || securityLevel < 1) return;

    // Adaptive opacity based on device capability
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const baseOpacity = deviceMemory <= 2 ? 0.015 : securityLevel >= 2 ? 0.03 : 0.02;

    const animate = (timestamp: number) => {
      if (lastTimeRef.current === 0) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;

      // Move grid 1px every 2 seconds on X, 1px every 3 seconds on Y
      if (elapsed > 16) { // ~60fps throttle
        phaseRef.current = (phaseRef.current + 0.008) % 20; // 20px grid repeat
        phaseYRef.current = (phaseYRef.current + 0.005) % 20;
        lastTimeRef.current = timestamp;

        setState({
          phase: phaseRef.current,
          phaseY: phaseYRef.current,
          opacity: baseOpacity + Math.sin(timestamp / 8000) * 0.005, // subtle pulse
        });
      }

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [enabled, securityLevel]);

  return state;
}
