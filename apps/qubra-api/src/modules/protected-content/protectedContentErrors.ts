import { Data } from "effect";

export class ViewerSessionExpiredError extends Data.TaggedError("ViewerSessionExpiredError")<{
  message: string;
}> {}

export class ViewerSessionInvalidError extends Data.TaggedError("ViewerSessionInvalidError")<{
  message: string;
}> {}

export class ContentAccessDeniedError extends Data.TaggedError("ContentAccessDeniedError")<{
  message: string;
  requiresSubscription?: boolean;
  appOnlyAccess?: boolean;
}> {}

export class ConcurrentViewLimitError extends Data.TaggedError("ConcurrentViewLimitError")<{
  message: string;
  currentCount: number;
  maxAllowed: number;
}> {}

export class ContentChunkError extends Data.TaggedError("ContentChunkError")<{
  message: string;
  details?: unknown;
}> {}

export class ForensicTrackingError extends Data.TaggedError("ForensicTrackingError")<{
  message: string;
}> {}
