import { Data } from "effect";

export class AdminUnauthorizedError extends Data.TaggedError("AdminUnauthorizedError")<{
  readonly message: string;
}> {}

export class AdminValidationError extends Data.TaggedError("AdminValidationError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class AdminNotFoundError extends Data.TaggedError("AdminNotFoundError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class AdminConflictError extends Data.TaggedError("AdminConflictError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}
