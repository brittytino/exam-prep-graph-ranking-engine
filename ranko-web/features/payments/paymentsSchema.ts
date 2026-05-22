import { Schema } from "effect";

export const CreateOrderRequestSchema = Schema.Struct({
  itemType: Schema.Literal("material", "plan", "wallet_topup"),
  itemId: Schema.optional(Schema.String),
  amountPaise: Schema.optional(Schema.Number),
});

export type CreateOrderDto = Schema.Schema.Type<typeof CreateOrderRequestSchema>;

export const VerifyPaymentRequestSchema = Schema.Struct({
  razorpayOrderId: Schema.String,
  razorpayPaymentId: Schema.String,
  razorpaySignature: Schema.String,
});

export type VerifyPaymentDto = Schema.Schema.Type<typeof VerifyPaymentRequestSchema>;

export const CreateOrderResponseSchema = Schema.Struct({
  orderId: Schema.String,
  amount: Schema.Number,
  currency: Schema.String,
  keyId: Schema.String,
});

export const VerifyPaymentResponseSchema = Schema.Struct({
  success: Schema.Boolean,
  message: Schema.optional(Schema.String),
});
