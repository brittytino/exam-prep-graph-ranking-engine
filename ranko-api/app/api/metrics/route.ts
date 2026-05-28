import { NextResponse } from 'next/server';
import { register } from '@/src/common/telemetry';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // Optional: Add basic auth or token verification if exposing publicly
  const metrics = await register.metrics();
  return new NextResponse(metrics, {
    headers: {
      'Content-Type': register.contentType,
    },
  });
}
