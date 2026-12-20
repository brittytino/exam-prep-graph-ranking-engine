import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { createLogger } from '@/src/common/logger';

const log = createLogger('http');

// ─── Typed Error Classes ──────────────────────────────────────────────────────

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR', details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 400, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
    this.name = 'ConflictError';
  }
}

export class InsufficientBalanceError extends AppError {
  constructor(required: number, available: number) {
    super(
      `Insufficient wallet balance. Required: ₹${(required / 100).toFixed(2)}, Available: ₹${(available / 100).toFixed(2)}`,
      402,
      'INSUFFICIENT_BALANCE',
      { required, available }
    );
    this.name = 'InsufficientBalanceError';
  }
}

export class RateLimitError extends AppError {
  readonly retryAfter: number;
  constructor(message: string, retryAfter?: number) {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter ?? 60;
  }
}

export class PaymentError extends AppError {
  constructor(message: string, code = 'PAYMENT_ERROR') {
    super(message, 402, code);
    this.name = 'PaymentError';
  }
}

// ─── Response Builders ────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    pages?: number;
    cursor?: string;
    requestId?: string;
  };
}

export function ok<T>(data: T, status = 200, meta?: ApiResponse['meta']): NextResponse {
  const body: ApiResponse<T> = { ok: true, data, ...(meta ? { meta } : {}) };
  return NextResponse.json(body, { status });
}

export function created<T>(data: T): NextResponse {
  return ok(data, 201);
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function fail(message: string, status = 400, code = 'BAD_REQUEST', details?: unknown): NextResponse {
  const body: ApiResponse = {
    ok: false,
    error: { code, message, ...(details !== undefined ? { details } : {}) },
  };
  return NextResponse.json(body, { status });
}

// ─── Centralized Exception Handler ───────────────────────────────────────────

export function handleError(error: unknown, fallbackMessage = 'An unexpected error occurred'): NextResponse {
  // Zod validation errors
  if (error instanceof ZodError) {
    log.debug({ errors: error.issues }, 'Zod validation failed');
    return fail('Validation failed', 400, 'VALIDATION_ERROR', error.issues);
  }

  // Typed AppErrors — clean, predictable
  if (error instanceof AppError) {
    if (error.statusCode >= 500) {
      log.error({ code: error.code, message: error.message }, 'Application error');
    } else {
      log.debug({ code: error.code, message: error.message }, 'Client error');
    }

    const headers: Record<string, string> = {};
    if (error instanceof RateLimitError) {
      headers['Retry-After'] = String(error.retryAfter);
    }

    return NextResponse.json(
      {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details !== undefined ? { details: error.details } : {}),
        },
      },
      { status: error.statusCode, headers }
    );
  }

  // Native Error — map common messages to HTTP codes
  if (error instanceof Error) {
    const msg = error.message;

    // Auth errors (legacy compatibility)
    if (msg === 'Unauthorized' || msg.includes('Invalid or already used OTP') || msg.includes('OTP expired')) {
      return fail(msg, 401, 'UNAUTHORIZED');
    }
    if (msg === 'Forbidden') {
      return fail(msg, 403, 'FORBIDDEN');
    }
    if (msg.includes('not found')) {
      return fail(msg, 404, 'NOT_FOUND');
    }
    if (msg.includes('Rate limit') || msg.includes('Too many')) {
      return fail(msg, 429, 'RATE_LIMIT_EXCEEDED');
    }
    if (msg.includes('Insufficient')) {
      return fail(msg, 402, 'INSUFFICIENT_BALANCE');
    }
    if (msg.includes('already exists') || msg.includes('duplicate')) {
      return fail(msg, 409, 'CONFLICT');
    }

    // Prisma unique constraint violation
    if (msg.includes('Unique constraint failed')) {
      return fail('Resource already exists', 409, 'CONFLICT');
    }

    log.error({ message: msg, stack: error.stack }, 'Unhandled error');
    return fail(
      process.env.NODE_ENV === 'production' ? fallbackMessage : msg,
      500,
      'INTERNAL_ERROR'
    );
  }

  log.error({ error }, 'Unknown error type');
  return fail(fallbackMessage, 500, 'INTERNAL_ERROR');
}
