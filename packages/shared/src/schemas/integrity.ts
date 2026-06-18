import { z } from "zod";

export const HeartbeatRequestSchema = z.object({
  sessionId: z.string().uuid(),
  tabFingerprint: z.string(),
});

export const ViolationReportSchema = z.object({
  sessionId: z.string().uuid(),
  violationType: z.enum([
    "tab_switch",
    "window_blur",
    "fullscreen_exit",
    "devtools_keyboard",
    "devtools_size",
    "screenshot_attempt",
    "copy_paste",
    "idle_timeout",
    "right_click",
    "double_click",
    "select_all"
  ]),
  metadata: z.record(z.string(), z.any()).optional()
});

export type HeartbeatRequest = z.infer<typeof HeartbeatRequestSchema>;
export type ViolationReport = z.infer<typeof ViolationReportSchema>;
