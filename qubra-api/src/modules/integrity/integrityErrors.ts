import { Data } from "effect";

export class SessionTerminatedError extends Data.TaggedError("SessionTerminatedError")<{
  readonly message: string;
}> {}

export class DuplicateSessionError extends Data.TaggedError("DuplicateSessionError")<{
  readonly message: string;
}> {}

export class IntegrityViolationLimitError extends Data.TaggedError("IntegrityViolationLimitError")<{
  readonly message: string;
}> {}
