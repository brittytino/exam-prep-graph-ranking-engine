import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { nanoid } from 'nanoid';

export async function proxy(request: NextRequest) {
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

  return response;
}

export const config = {
  matcher: '/api/:path*',
};
