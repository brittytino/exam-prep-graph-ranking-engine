import { Schema } from "@effect/schema";

export const WalletTxTypeSchema = Schema.Union(
  Schema.Literal("onboarding_bonus"),
  Schema.Literal("purchase"),
  Schema.Literal("top_up"),
  Schema.Literal("reward"),
  Schema.Literal("streak_reward"),
  Schema.Literal("leaderboard_reward"),
  Schema.Literal("referral_reward"),
  Schema.Literal("refund"),
  Schema.Literal("creator_earning"),
  Schema.Literal("payout")
);

export const WalletOpOptionsSchema = Schema.Struct({
  userId: Schema.String.pipe(Schema.nonEmptyString()),
  amountPaise: Schema.Number.pipe(Schema.positive()),
  type: WalletTxTypeSchema,
  idempotencyKey: Schema.String.pipe(Schema.nonEmptyString()),
  referenceId: Schema.optional(Schema.String),
  referenceType: Schema.optional(Schema.String),
  metadata: Schema.optional(Schema.Record({ key: Schema.String, value: Schema.Unknown }))
});

export const WalletHistoryOptionsSchema = Schema.Struct({
  userId: Schema.String.pipe(Schema.nonEmptyString()),
  limit: Schema.optional(Schema.Number),
  cursor: Schema.optional(Schema.String),
  type: Schema.optional(WalletTxTypeSchema)
});

export type WalletOpOptionsDto = Schema.Schema.Type<typeof WalletOpOptionsSchema>;
export type WalletHistoryOptionsDto = Schema.Schema.Type<typeof WalletHistoryOptionsSchema>;
