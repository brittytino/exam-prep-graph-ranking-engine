import { Data } from "effect";

export class NotVerifiedCreatorError extends Data.TaggedError("NotVerifiedCreatorError")<{
  readonly message: string;
}> {}

export class InsufficientCreatorBalanceError extends Data.TaggedError("InsufficientCreatorBalanceError")<{
  readonly message: string;
}> {}

export class MinimumWithdrawalError extends Data.TaggedError("MinimumWithdrawalError")<{
  readonly message: string;
}> {}

export class SubmissionNotFoundError extends Data.TaggedError("SubmissionNotFoundError")<{
  readonly message: string;
}> {}

export class SubmissionNotInReviewError extends Data.TaggedError("SubmissionNotInReviewError")<{
  readonly message: string;
}> {}

export class DuplicateMaterialError extends Data.TaggedError("DuplicateMaterialError")<{
  readonly message: string;
}> {}
