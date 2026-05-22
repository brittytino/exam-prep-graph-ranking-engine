import { Data } from "effect";

export interface WalletErrorOptions {
  readonly message: string;
  readonly details?: unknown;
}

export class InsufficientBalanceError extends Data.TaggedError("InsufficientBalanceError")<WalletErrorOptions & { readonly required: number; readonly available: number }> {}
export class InvalidAmountError extends Data.TaggedError("InvalidAmountError")<WalletErrorOptions> {}
export class WalletNotFoundError extends Data.TaggedError("WalletNotFoundError")<WalletErrorOptions> {}
