import { Schema } from "@effect/schema";

export const CreateOrderSchema = Schema.Struct({
  itemType: Schema.Union(Schema.Literal("material"), Schema.Literal("plan"), Schema.Literal("wallet_topup")),
  itemId: Schema.optional(Schema.String),
  amountPaise: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive()))
});

export const VerifyPaymentSchema = Schema.Struct({
  razorpayOrderId: Schema.optional(Schema.String.pipe(Schema.nonEmptyString())),
  razorpaySubscriptionId: Schema.optional(Schema.String.pipe(Schema.nonEmptyString())),
  razorpayPaymentId: Schema.String.pipe(Schema.nonEmptyString()),
  razorpaySignature: Schema.String.pipe(Schema.nonEmptyString())
});

export const CreateSubscriptionSchema = Schema.Struct({
  planId: Schema.String.pipe(Schema.nonEmptyString()),
});

export type CreateOrderDto = Schema.Schema.Type<typeof CreateOrderSchema>;
export type VerifyPaymentDto = Schema.Schema.Type<typeof VerifyPaymentSchema>;
export type CreateSubscriptionDto = Schema.Schema.Type<typeof CreateSubscriptionSchema>;
