import { useEffect, useRef, useState, useCallback } from "react";
import type { WatermarkPayload } from "./useProtectedViewer";

const ZONES = [
  { x: "10%", y: "10%" }, { x: "50%", y: "10%" }, { x: "85%", y: "10%" },
  { x: "10%", y: "45%" }, { x: "50%", y: "45%" }, { x: "85%", y: "45%" },
  { x: "10%", y: "80%" }, { x: "50%", y: "80%" }, { x: "85%", y: "80%" },
];

export interface DynamicWatermarkState {
  lines: string[];
  zone: { x: string; y: string };
  opacity: number;
  rotation: number;
  fontSize: number;
}

/**
 * Animates forensic watermark overlay.
 * - Shifts position every 4-7 seconds across a 9-zone grid
 * - Randomizes opacity (0.05–0.14) and rotation (-12° to +12°)
 * - Makes static cropping ineffective against the watermark
 * - Uses requestAnimationFrame-safe interval with cleanup
 */
export function useDynamicWatermark(
  payload: WatermarkPayload | null,
  enabled: boolean
): DynamicWatermarkState {
  const [state, setState] = useState<DynamicWatermarkState>({
    lines: [],
    zone: ZONES[4], // Center by default
    opacity: 0.08,
    rotation: 0,
    fontSize: 11,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastZoneIndexRef = useRef(4);

  const getLines = useCallback((p: WatermarkPayload): string[] => [
    `RANKO • UID:${p.userId}`,
    `${p.emailHash} • ${p.ipRegion}`,
    `SID:${p.sessionId} • ${p.nonce}`,
    new Date(p.timestamp).toLocaleString("en-IN", {
      dateStyle: "short",
      timeStyle: "short",
    }),
  ], []);

  const randomize = useCallback(() => {
    if (!payload) return;

    // Pick a different zone each time (avoid same zone twice in a row)
    let newIndex: number;
    do {
      newIndex = Math.floor(Math.random() * ZONES.length);
    } while (newIndex === lastZoneIndexRef.current && ZONES.length > 1);
    lastZoneIndexRef.current = newIndex;

    setState({
      lines: getLines(payload),
      zone: ZONES[newIndex],
      opacity: 0.05 + Math.random() * 0.09, // 5%-14%
      rotation: -12 + Math.random() * 24, // -12° to +12°
      fontSize: 10 + Math.floor(Math.random() * 3), // 10-12px
    });
  }, [payload, getLines]);

  useEffect(() => {
    if (!enabled || !payload) return;

    // Initial render
    randomize();

    // Shift every 4-7 seconds
    const scheduleNext = () => {
      const delay = 4000 + Math.random() * 3000;
      intervalRef.current = setTimeout(() => {
        randomize();
        scheduleNext();
      }, delay);
    };
    scheduleNext();

    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current);
    };
  }, [enabled, payload, randomize]);

  return state;
}
