import { NextRequest } from 'next/server';
import { getSessionFromRequest } from '@/src/common/auth';
import IORedis from 'ioredis';
import { env } from '@/src/config/env';
import { Redacted } from 'effect';

/**
 * GET /api/battle/[id]/stream
 * Server-Sent Events stream for real-time battle events.
 * Subscribes to Redis pub/sub channel `battle:{id}` and forwards messages to client.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { id: sessionId } = await params;

  // Create a dedicated subscriber connection (cannot share with regular commands)
  const redisUrl = new URL(Redacted.value(env.REDIS_URL));
  const subscriber = new IORedis({
    host: redisUrl.hostname,
    port: parseInt(redisUrl.port || '6379'),
    password: redisUrl.password || undefined,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });

  const channel = `battle:${sessionId}`;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Send keep-alive comment every 15s
      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': keep-alive\n\n'));
        } catch {
          clearInterval(keepAlive);
        }
      }, 15_000);

      subscriber.on('message', (_ch: string, message: string) => {
        try {
          controller.enqueue(encoder.encode(`data: ${message}\n\n`));
        } catch {
          // Client disconnected
        }
      });

      subscriber.on('error', () => {
        clearInterval(keepAlive);
        try { controller.close(); } catch {}
        subscriber.disconnect();
      });

      await subscriber.subscribe(channel);

      // Cleanup on client disconnect
      request.signal.addEventListener('abort', () => {
        clearInterval(keepAlive);
        subscriber.unsubscribe(channel).finally(() => {
          subscriber.disconnect();
          try { controller.close(); } catch {}
        });
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type':  'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection':    'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
