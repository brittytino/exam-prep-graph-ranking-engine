import { Effect, Context, Layer } from "effect";
import { Redis } from "ioredis";
import { getRedis } from "./redis";
import { CacheError } from "./errors";

export class RedisService extends Context.Tag("RedisService")<
  RedisService,
  Redis
>() {}

export const RedisLive = Layer.sync(RedisService, () => getRedis());

export const withRedis = <A>(
  f: (redis: Redis) => Promise<A>
): Effect.Effect<A, CacheError, RedisService> =>
  Effect.gen(function* () {
    const redis = yield* RedisService;
    return yield* Effect.tryPromise({
      try: () => f(redis),
      catch: (e) => new CacheError({ message: "Redis operation failed", details: e }),
    });
  });

export const getCache = (key: string): Effect.Effect<string | null, CacheError, RedisService> =>
  withRedis((redis) => redis.get(key));

export const setCache = (key: string, value: string, ttlSeconds?: number): Effect.Effect<"OK", CacheError, RedisService> =>
  withRedis(async (redis) => {
    if (ttlSeconds) {
      const res = await redis.set(key, value, "EX", ttlSeconds);
      if (res !== "OK") throw new Error("Failed to set cache");
      return "OK" as const;
    }
    const res = await redis.set(key, value);
    if (res !== "OK") throw new Error("Failed to set cache");
    return "OK" as const;
  });

export const delCache = (key: string): Effect.Effect<number, CacheError, RedisService> =>
  withRedis((redis) => redis.del(key));

export const incrCache = (key: string): Effect.Effect<number, CacheError, RedisService> =>
  withRedis((redis) => redis.incr(key));

export const expireCache = (key: string, ttlSeconds: number): Effect.Effect<number, CacheError, RedisService> =>
  withRedis((redis) => redis.expire(key, ttlSeconds));
