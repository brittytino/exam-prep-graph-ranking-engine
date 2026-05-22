import { Data } from "effect";

export class AcademicNotFoundError extends Data.TaggedError("AcademicNotFoundError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class AcademicValidationError extends Data.TaggedError("AcademicValidationError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class AcademicConflictError extends Data.TaggedError("AcademicConflictError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}
