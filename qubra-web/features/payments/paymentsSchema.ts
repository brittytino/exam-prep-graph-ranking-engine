import { Schema } from "effect";

export const CreateOrderRequestSchema = Schema.Struct({
  itemType: Schema.Literal("material", "plan", "wallet_topup"),
  itemId: Schema.optional(Schema.String),
  amountPaise: Schema.optional(Schema.Number),
});

export type CreateOrderDto = Schema.Schema.Type<typeof CreateOrderRequestSchema>;

export const VerifyPaymentRequestSchema = Schema.Struct({
  razorpayOrderId: Schema.optional(Schema.String),
  razorpayPaymentId: Schema.String,
  razorpaySignature: Schema.String,
  razorpaySubscriptionId: Schema.optional(Schema.String),
});

export type VerifyPaymentDto = Schema.Schema.Type<typeof VerifyPaymentRequestSchema>;

export const CreateOrderResponseSchema = Schema.Struct({
  orderId: Schema.optional(Schema.String),
  amount: Schema.optional(Schema.Number),
  currency: Schema.optional(Schema.String),
  keyId: Schema.optional(Schema.String),
  key: Schema.optional(Schema.String),
  isSubscription: Schema.optional(Schema.Boolean),
  subscriptionId: Schema.optional(Schema.String),
});

export const VerifyPaymentResponseSchema = Schema.Struct({
  success: Schema.Boolean,
  message: Schema.optional(Schema.String),
});
