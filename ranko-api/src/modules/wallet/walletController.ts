import { NextRequest } from "next/server";
import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { DatabaseLive } from "@/src/common/prisma.server";
import { RedisLive } from "@/src/common/redis.server";
import { ok, fail } from "@/src/common/http";
import * as WalletService from "./walletService.server";
import { WalletTxTypeSchema } from "./walletSchema";

export const WalletRuntime = ManagedRuntime.make(Layer.merge(DatabaseLive, RedisLive));

export class WalletController {
  static async getBalanceAndHistory(request: NextRequest, userId: string) {
    try {
      const searchParams = request.nextUrl.searchParams;
      const cursorRaw = searchParams.get("cursor");
      const limitRaw = parseInt(searchParams.get("limit") ?? "20", 10);
      const typeRaw = searchParams.get("type");

      const limit = isNaN(limitRaw) ? 20 : limitRaw;
      const cursor = cursorRaw || undefined;
      const type = typeRaw ? Schema.decodeUnknownSync(WalletTxTypeSchema)(typeRaw) : undefined;

      const program = Effect.all([
        WalletService.getBalanceEffect(userId),
        WalletService.getTransactionHistoryEffect({ userId, limit, cursor, type }),
      ]).pipe(
        Effect.map(([balance, history]) =>
          ok({
            balancePaise: balance,
            balanceRupees: (balance / 100).toFixed(2),
            transactions: history.transactions,
            pagination: history.pagination,
          })
        ),
        Effect.catchAll((e: { _tag: string; message: string; details?: unknown }) => {
          switch (e._tag) {
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await WalletRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }
}
