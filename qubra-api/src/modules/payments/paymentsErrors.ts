import { Data } from "effect";

export interface PaymentErrorOptions {
  readonly message: string;
  readonly details?: unknown;
}

export class InvalidPaymentAmountError extends Data.TaggedError("InvalidPaymentAmountError")<PaymentErrorOptions> {}
export class InvalidSignatureError extends Data.TaggedError("InvalidSignatureError")<PaymentErrorOptions> {}
export class ItemNotFoundError extends Data.TaggedError("ItemNotFoundError")<PaymentErrorOptions> {}
export class AlreadyPurchasedError extends Data.TaggedError("AlreadyPurchasedError")<PaymentErrorOptions> {}
export class RazorpayError extends Data.TaggedError("RazorpayError")<PaymentErrorOptions> {}
