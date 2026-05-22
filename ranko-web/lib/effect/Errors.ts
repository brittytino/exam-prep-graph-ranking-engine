import { Data } from "effect";
import { ParseError } from "effect/ParseResult";

export class ApiRequestError extends Data.TaggedError("ApiRequestError")<{
  readonly cause: unknown;
  readonly path: string;
  readonly message: string;
}> {}

export class ApiDecodeError extends Data.TaggedError("ApiDecodeError")<{
  readonly error: ParseError;
  readonly path: string;
}> {}

export class ApiStatusError extends Data.TaggedError("ApiStatusError")<{
  readonly status: number;
  readonly message: string;
  readonly path: string;
  readonly details?: unknown;
}> {}

export class NetworkError extends Data.TaggedError("NetworkError")<{
  readonly message: string;
  readonly path: string;
}> {}

export class UnauthorizedError extends Data.TaggedError("UnauthorizedError")<{
  readonly path: string;
}> {}
