import { Data } from "effect";

export class OnboardingValidationError extends Data.TaggedError("OnboardingValidationError")<{ readonly message: string; readonly details?: unknown }> {}
export class OnboardingConflictError extends Data.TaggedError("OnboardingConflictError")<{ readonly message: string; readonly details?: unknown }> {}
export class OnboardingLockError extends Data.TaggedError("OnboardingLockError")<{ readonly message: string; readonly details?: unknown }> {}
