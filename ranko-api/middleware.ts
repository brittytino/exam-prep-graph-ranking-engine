import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { nanoid } from 'nanoid';

// Simple in-memory fallback if Redis is unavailable in Edge runtime.
// For true edge rate limiting, we'd use @upstash/redis or similar, 
// since ioredis doesn't work in Vercel Edge Runtime natively without TCP support.
// Since Ranko runs on Docker (Node.js runtime), this middleware will run in Node.js if configured,
// but Next.js middleware forces Edge runtime. 
// For now, we add Correlation IDs and basic security headers.

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // 1. Correlation ID for Observability
  const correlationId = request.headers.get('x-correlation-id') || nanoid();
  response.headers.set('x-correlation-id', correlationId);

  // 2. Security Headers (CSP, HSTS, etc.)
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Note: Detailed Rate Limiting using Redis should ideally be done in the API route handlers
  // or via a custom Express server if using ioredis, because Next.js Edge runtime does not 
  // support standard 'net' TCP sockets which ioredis relies on.

  return response;
}

export const config = {
  matcher: '/api/:path*',
};
