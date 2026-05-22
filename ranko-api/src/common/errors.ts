import { Data } from "effect";

// ─── Infrastructure Errors ───────────────────────────────────────────────

export class DatabaseError extends Data.TaggedError("DatabaseError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class CacheError extends Data.TaggedError("CacheError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class NetworkError extends Data.TaggedError("NetworkError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class QueueError extends Data.TaggedError("QueueError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class EnvironmentError extends Data.TaggedError("EnvironmentError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

// ─── Common Domain Errors ────────────────────────────────────────────────

export class ValidationError extends Data.TaggedError("ValidationError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class UnauthorizedError extends Data.TaggedError("UnauthorizedError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class ForbiddenError extends Data.TaggedError("ForbiddenError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class NotFoundError extends Data.TaggedError("NotFoundError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class ConflictError extends Data.TaggedError("ConflictError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class RateLimitError extends Data.TaggedError("RateLimitError")<{
  readonly message: string;
  readonly retryAfter?: number;
  readonly details?: unknown;
}> {}
