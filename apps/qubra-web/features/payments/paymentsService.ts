import { request } from "../../lib/effect/ApiClient";
import {
  CreateOrderDto,
  CreateOrderResponseSchema,
  VerifyPaymentDto,
  VerifyPaymentResponseSchema,
} from "./paymentsSchema";

export const paymentsService = {
  createOrder: (params: CreateOrderDto) => {
    return request("/api/payments/order", CreateOrderResponseSchema, {
      method: "POST",
      body: JSON.stringify(params),
    });
  },

  verifyPayment: (params: VerifyPaymentDto) => {
    return request("/api/payments/verify", VerifyPaymentResponseSchema, {
      method: "POST",
      body: JSON.stringify(params),
    });
  },
};
