import { Data } from "effect";

export class MaterialNotFoundError extends Data.TaggedError("MaterialNotFoundError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class MaterialAccessDeniedError extends Data.TaggedError("MaterialAccessDeniedError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class MaterialSignedUrlError extends Data.TaggedError("MaterialSignedUrlError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}
