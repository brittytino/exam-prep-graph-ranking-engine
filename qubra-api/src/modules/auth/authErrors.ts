import { Data } from "effect";

export interface AuthErrorOptions {
  readonly message: string;
  readonly details?: unknown;
}

export class AccountLockedError extends Data.TaggedError("AccountLockedError")<AuthErrorOptions & { readonly retryAfter: number }> {}
export class InvalidOtpError extends Data.TaggedError("InvalidOtpError")<AuthErrorOptions> {}
export class ExpiredTokenError extends Data.TaggedError("ExpiredTokenError")<AuthErrorOptions> {}
export class InvalidTokenError extends Data.TaggedError("InvalidTokenError")<AuthErrorOptions> {}
export class UserNotFoundError extends Data.TaggedError("UserNotFoundError")<AuthErrorOptions> {}
export class GoogleOAuthError extends Data.TaggedError("GoogleOAuthError")<AuthErrorOptions> {}
