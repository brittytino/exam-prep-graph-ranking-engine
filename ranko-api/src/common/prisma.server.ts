import { Effect, Context, Layer } from "effect";
import { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "./prisma";
import { DatabaseError } from "./errors";

export class Database extends Context.Tag("Database")<
  Database,
  PrismaClient
>() {}

export const DatabaseLive = Layer.succeed(Database, prisma);

export const withDb = <A, E = never>(
  f: (db: PrismaClient) => Promise<A>
): Effect.Effect<A, DatabaseError | E, Database> =>
  Effect.gen(function* () {
    const db = yield* Database;
    return yield* Effect.tryPromise({
      try: () => f(db),
      catch: (e) => {
        if (e && typeof e === "object" && "_tag" in e) return e as E;
        return new DatabaseError({ message: "Database operation failed", details: e });
      },
    });
  });

export const withTransaction = <A, E = never>(
  f: (tx: Prisma.TransactionClient) => Promise<A>
): Effect.Effect<A, DatabaseError | E, Database> =>
  Effect.gen(function* () {
    const db = yield* Database;
    return yield* Effect.tryPromise({
      try: () => db.$transaction(f),
      catch: (e) => {
        if (e && typeof e === "object" && "_tag" in e) return e as E;
        return new DatabaseError({ message: "Database transaction failed", details: e });
      },
    });
  });
