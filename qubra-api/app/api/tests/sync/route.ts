import { NextRequest } from "next/server";
import { Effect } from "effect";
import { getRedis } from "@/src/common/redis";
import { verifySession } from "@/src/modules/auth/authService.server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("session_token")?.value;
  if (!token) {
    return new Response("Unauthorized", { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const sessionId = searchParams.get("sessionId");

  if (!sessionId) {
    return new Response("Missing sessionId", { status: 400 });
  }

  const payload = await Effect.runPromise(verifySession(token).pipe(Effect.catchAll(() => Effect.succeed(null))));
  if (!payload) {
    return new Response("Unauthorized", { status: 401 });
  }

  const userId = payload.sub;

  const stream = new ReadableStream({
    async start(controller) {
      const redis = getRedis();
      const channel = `test:sync:${sessionId}:${userId}`;

      const sendEvent = (event: string, data: any) => {
        try {
          controller.enqueue(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        } catch (e) {
          // Stream might be closed
        }
      };

      // Send initial connect
      sendEvent("connected", { status: "active", serverTime: Date.now() });

      const interval = setInterval(async () => {
        // Send heartbeat to prevent timeout and sync timer drift
        sendEvent("heartbeat", { serverTime: Date.now() });
      }, 5000);

      const subscriber = getRedis().duplicate();
      await subscriber.subscribe(channel);
      subscriber.on("message", (ch, message) => {
        if (ch === channel) {
          try {
            const parsed = JSON.parse(message);
            sendEvent(parsed.type, parsed.payload);
            if (parsed.type === "terminated") {
              clearInterval(interval);
              subscriber.unsubscribe();
              controller.close();
            }
          } catch (e) {}
        }
      });

      request.signal.addEventListener("abort", () => {
        clearInterval(interval);
        subscriber.unsubscribe();
        try { controller.close(); } catch(e) {}
      });
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
