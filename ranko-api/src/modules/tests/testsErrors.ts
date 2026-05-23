import { Data } from "effect";

export class TargetExamRequiredError extends Data.TaggedError("TargetExamRequiredError")<{
  readonly message: string;
}> {}

export class NoQuestionsAvailableError extends Data.TaggedError("NoQuestionsAvailableError")<{
  readonly message: string;
}> {}

export class TestExpiredError extends Data.TaggedError("TestExpiredError")<{
  readonly message: string;
}> {}

export class TestAlreadySubmittedError extends Data.TaggedError("TestAlreadySubmittedError")<{
  readonly message: string;
}> {}

export class PaymentRequiredError extends Data.TaggedError("PaymentRequiredError")<{
  readonly message: string;
}> {}

export class IntegrityViolationError extends Data.TaggedError("IntegrityViolationError")<{
  readonly message: string;
}> {}

export class TestSessionNotFoundError extends Data.TaggedError("TestSessionNotFoundError")<{
  readonly message: string;
}> {}

export class TestAttemptNotFoundError extends Data.TaggedError("TestAttemptNotFoundError")<{
  readonly message: string;
}> {}
