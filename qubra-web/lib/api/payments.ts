import { fetchApi } from "./client";
import { z } from "zod";
import {
  CreateOrderRequestSchema,
  CreateOrderResponseSchema,
  VerifyPaymentRequestSchema,
  VerifyPaymentResponseSchema,
} from "../schemas/payments";

export const paymentsApi = {
  createOrder: async (params: z.infer<typeof CreateOrderRequestSchema>) => {
    return fetchApi("/api/payments/order", CreateOrderResponseSchema, {
      method: "POST",
      body: JSON.stringify(params),
    });
  },

  verifyPayment: async (params: z.infer<typeof VerifyPaymentRequestSchema>) => {
    return fetchApi("/api/payments/verify", VerifyPaymentResponseSchema, {
      method: "POST",
      body: JSON.stringify(params),
    });
  },
};
