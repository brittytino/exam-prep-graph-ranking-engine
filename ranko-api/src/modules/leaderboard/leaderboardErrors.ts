import { Data } from "effect";

export class LeaderboardNotFoundError extends Data.TaggedError("LeaderboardNotFoundError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class LeaderboardConsistencyError extends Data.TaggedError("LeaderboardConsistencyError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class LeaderboardVisibilityError extends Data.TaggedError("LeaderboardVisibilityError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}
