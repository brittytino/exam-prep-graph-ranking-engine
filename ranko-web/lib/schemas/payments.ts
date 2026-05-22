import { z } from "zod";

export const CreateOrderRequestSchema = z.object({
  itemType: z.enum(["material", "plan", "wallet_topup"]),
  itemId: z.string().optional(),
  amountPaise: z.number().optional()
});

export const VerifyPaymentRequestSchema = z.object({
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string()
});

export const CreateOrderResponseSchema = z.object({
  orderId: z.string(),
  amount: z.number(),
  currency: z.string(),
  keyId: z.string(),
});

export const VerifyPaymentResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

// To fetch history, we assume there's a user payments history endpoint 
// but wait, there isn't one defined in paymentsController.ts.
// It will be added or we mock it.
