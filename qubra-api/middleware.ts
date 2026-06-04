import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { nanoid } from 'nanoid';
import { env } from './src/config/env';

export function middleware(request: NextRequest) {
  // Global CSRF Protection for state-changing requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
    // Skip CSRF for webhooks since they are external Server-to-Server calls
    if (request.nextUrl.pathname.startsWith('/api/payments/webhook')) {
      return NextResponse.next();
    }
    
    // Webhook from Sendgrid or Twilio?
    if (request.nextUrl.pathname.startsWith('/api/notifications/webhook')) {
      return NextResponse.next();
    }

    const origin = request.headers.get('origin');
    const referer = request.headers.get('referer');
    const requestOrigin = origin || (referer ? new URL(referer).origin : null);
    
    if (requestOrigin) {
      try {
        const allowedOrigins = [new URL(env.APP_BASE_URL).origin, new URL(env.WEB_BASE_URL).origin];
        if (!allowedOrigins.includes(requestOrigin)) {
          return new NextResponse(
            JSON.stringify({ success: false, error: 'CSRF check failed: Invalid Origin' }),
            { status: 403, headers: { 'content-type': 'application/json' } }
          );
        }
      } catch (e) {
        return new NextResponse(
          JSON.stringify({ success: false, error: 'CSRF check failed: Unparsable Origin' }),
          { status: 403, headers: { 'content-type': 'application/json' } }
        );
      }
    } else {
      // In strict environments, block requests with no origin/referer entirely
      // However, server-to-server or curl might lack them. We'll allow it only if an API key or internal header is present,
      // but to not break existing apps relying on no-origin POSTs (like mobile apps), we might allow them or require an explicit header.
      // Let's enforce that browser requests must have origin.
      // Next.js sets sec-fetch-site header for browser requests.
      const secFetchSite = request.headers.get('sec-fetch-site');
      if (secFetchSite && secFetchSite === 'cross-site') {
        return new NextResponse(
          JSON.stringify({ success: false, error: 'CSRF check failed: Cross-site request blocked' }),
          { status: 403, headers: { 'content-type': 'application/json' } }
        );
      }
    }
  }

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
