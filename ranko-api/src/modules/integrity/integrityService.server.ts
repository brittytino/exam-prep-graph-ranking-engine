import { Effect } from "effect";
import { withDb, withTransaction } from "@/src/common/prisma.server";
import { DuplicateSessionError, SessionTerminatedError } from "./integrityErrors";
import * as Repo from "./integrityRepository.server";
import { publishIntegrityCommandEffect, registerHeartbeatEffect, getHeartbeatStateEffect } from "./integrityRealtime.server";
import { ViolationReport } from "./integritySchema";

const WARNING_LIMIT = 5;

const VIOLATION_SEVERITY_MAP: Record<string, "low" | "medium" | "high" | "critical"> = {
  right_click: "low",
  double_click: "low",
  select_all: "low",
  copy_paste: "medium",
  window_blur: "medium",
  tab_switch: "medium",
  idle_timeout: "medium",
  fullscreen_exit: "high",
  devtools_keyboard: "high",
  devtools_size: "high",
  screenshot_attempt: "high",
};

const VIOLATIONS_COUNT_TOWARDS_LIMIT = new Set([
  "copy_paste",
  "window_blur",
  "tab_switch",
  "idle_timeout",
  "fullscreen_exit",
  "devtools_keyboard",
  "devtools_size",
  "screenshot_attempt",
]);

export const processHeartbeatEffect = (userId: string, sessionId: string, tabFingerprint: string) =>
  Effect.gen(function* () {
    const session = yield* withDb(db => Repo.getSessionIntegrityStateTx(db, sessionId, userId));
    
    if (!session) return yield* Effect.fail(new SessionTerminatedError({ message: "Session not found." }));
    if (session.status === "terminated") return yield* Effect.fail(new SessionTerminatedError({ message: "Session was terminated." }));
    if (session.status !== "active") return yield* Effect.succeed({ status: "ok" }); // Allow closed sessions to heartbeat without error, just ignore.

    const lastHeartbeat = yield* getHeartbeatStateEffect(sessionId);
    
    // Duplicate tab detection logic
    if (lastHeartbeat && lastHeartbeat.tabFingerprint !== tabFingerprint) {
      // Another tab is active. We must log a high-severity duplicate session violation for the NEW tab
      // and force the OLD tab to logout via SSE.
      yield* publishIntegrityCommandEffect(sessionId, {
        type: "DUPLICATE_SESSION_LOGOUT",
        allowedFingerprint: tabFingerprint
      });

      // We'll log the violation
      yield* withDb(db => Repo.logViolationTx(db, {
        userId,
        sessionId,
        violationType: "duplicate_tab",
        severity: "critical",
        metadataJson: { oldFingerprint: lastHeartbeat.tabFingerprint, newFingerprint: tabFingerprint }
      }));
    }

    yield* registerHeartbeatEffect(sessionId, tabFingerprint);

    return { status: "ok", warningCount: session.warningCount };
  });

export const reportViolationEffect = (userId: string, payload: ViolationReport) =>
  Effect.gen(function* () {
    const { sessionId, violationType, metadata } = payload;
    
    const severity = VIOLATION_SEVERITY_MAP[violationType] ?? "low";
    const counts = VIOLATIONS_COUNT_TOWARDS_LIMIT.has(violationType);

    yield* withTransaction(async (tx) => {
      const session = await Repo.getSessionIntegrityStateTx(tx, sessionId, userId);
      if (!session || session.status === "terminated") return;

      await Repo.logViolationTx(tx, {
        userId,
        sessionId,
        violationType,
        severity,
        metadataJson: metadata ?? {}
      });

      if (counts) {
        const updated = await Repo.incrementWarningCountTx(tx, sessionId, userId);
        
        if (updated.warningCount >= WARNING_LIMIT) {
          // Terminate
          await Repo.terminateSessionTx(tx, sessionId, userId);
        }
      }
    });

    const finalSession = yield* withDb(db => Repo.getSessionIntegrityStateTx(db, sessionId, userId));
    
    if (finalSession && finalSession.status === "terminated") {
      yield* publishIntegrityCommandEffect(sessionId, {
        type: "FORCE_TERMINATE",
        reason: "Warning limit exceeded"
      });
      return { status: "terminated", warningCount: finalSession.warningCount };
    }

    return { status: "warned", warningCount: finalSession?.warningCount ?? 0 };
  });

export const getIntegrityAuditLogEffect = (sessionId: string) =>
  Effect.gen(function* () {
    return yield* withDb(db => db.integrityViolation.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' }
    }));
  });
