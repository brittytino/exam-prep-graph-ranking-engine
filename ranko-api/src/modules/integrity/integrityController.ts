import { Effect } from "effect";
import { ValidationError, UnauthorizedError } from "@/src/common/errors";
import { processHeartbeatEffect, reportViolationEffect } from "./integrityService.server";
import { HeartbeatRequestSchema, ViolationReportSchema } from "./integritySchema";
import { getRedis } from "@/src/common/redis";
import { z } from "zod";

export const handleHeartbeat = (userId: string, body: unknown) =>
  Effect.gen(function* () {
    const parseResult = HeartbeatRequestSchema.safeParse(body);
    if (!parseResult.success) {
      return yield* Effect.fail(new ValidationError({ message: "Invalid payload", details: parseResult.error }));
    }
    const { sessionId, tabFingerprint } = parseResult.data;

    return yield* Effect.catchAll(
      processHeartbeatEffect(userId, sessionId, tabFingerprint),
      (e) => {
        if (e._tag === "SessionTerminatedError") {
          return Effect.fail(new UnauthorizedError({ message: e.message }));
        }
        return Effect.fail(new Error("Heartbeat failed"));
      }
    );
  });

export const handleViolation = (userId: string, body: unknown) =>
  Effect.gen(function* () {
    const parseResult = ViolationReportSchema.safeParse(body);
    if (!parseResult.success) {
      return yield* Effect.fail(new ValidationError({ message: "Invalid payload", details: parseResult.error }));
    }

    return yield* reportViolationEffect(userId, parseResult.data);
  });

export const handleSSEStream = (userId: string, sessionId: string) => {
  return new ReadableStream({
    async start(controller) {
      const redis = getRedis().duplicate();
      const channel = `integrity_stream:${sessionId}`;
      
      await redis.subscribe(channel);
      
      controller.enqueue(`data: ${JSON.stringify({ type: "CONNECTED" })}\n\n`);

      redis.on("message", (ch, message) => {
        if (ch === channel) {
          controller.enqueue(`data: ${message}\n\n`);
        }
      });

      // Maintain connection
      const interval = setInterval(() => {
        controller.enqueue(`: ping\n\n`);
      }, 15000);

      // Cleanup on close
      // The ReadableStream does not have a close event for the backend, 
      // but if the client disconnects, writes will fail or we can handle it via `cancel`.
      return {
        cancel() {
          clearInterval(interval);
          redis.unsubscribe(channel);
          redis.quit();
        }
      };
    },
    cancel() {
      // Handled above
    }
  });
};
