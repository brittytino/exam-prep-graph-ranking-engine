import { Logger, Layer, Cause, HashMap } from "effect";
import { logger } from "./logger";

export const PinoLogger = Logger.make(({ logLevel, message, annotations, cause }) => {
  const pinoLevel = logLevel.label.toLowerCase() as "fatal" | "error" | "warn" | "info" | "debug" | "trace";
  const meta: Record<string, unknown> = {};

  HashMap.forEach(annotations, (value, key) => {
    meta[key] = value;
  });

  if (cause && !Cause.isEmpty(cause)) {
    meta['cause'] = Cause.pretty(cause);
  }

  const logFn = logger[pinoLevel] ?? logger.info;
  
  if (Object.keys(meta).length > 0) {
    logFn.bind(logger)(meta, String(message));
  } else {
    logFn.bind(logger)(String(message));
  }
});

export const PinoLoggerLayer = Logger.replace(Logger.defaultLogger, PinoLogger);
