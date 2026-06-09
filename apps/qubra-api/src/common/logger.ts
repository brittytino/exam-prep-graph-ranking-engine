import pino from 'pino';
import { env } from '@/src/config/env';

const isDev = process.env['NODE_ENV'] !== 'production';

export const logger = pino({
  level: process.env['LOG_LEVEL'] ?? (isDev ? 'debug' : 'info'),
  ...(isDev
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        },
      }
    : {
        // Production: JSON structured logs — compatible with Datadog / CloudWatch / Loki
        formatters: {
          level(label: string) {
            return { level: label };
          },
        },
        timestamp: pino.stdTimeFunctions.isoTime,
      }),
  redact: {
    // Never leak secrets in logs
    paths: [
      'password',
      'codeHash',
      'code_hash',
      'token',
      'jwt',
      'authorization',
      'cookie',
      'rk_session',
      'pan_number',
      'bank_account_encrypted',
      '*.secret',
      '*.password',
      '*.token',
    ],
    censor: '[REDACTED]',
  },
  base: {
    service: 'qubra-api',
    env: process.env['NODE_ENV'] ?? 'development',
  },
});

/** Create a child logger with a specific module context */
export function createLogger(module: string) {
  return logger.child({ module });
}
