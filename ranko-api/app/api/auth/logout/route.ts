import { NextRequest } from 'next/server';
import { ok, handleError } from '@/src/common/http';
import { getSessionFromRequest, clearSessionCookie, revokeSession } from '@/src/common/auth';
import { NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);

    // Revoke the specific JWT token in Redis blocklist
    if (session?.jti) {
      const ttl = session.exp ? Math.max(0, session.exp - Math.floor(Date.now() / 1000)) : 86400;
      await revokeSession(session.jti, ttl);
    }

    const response = ok({ message: 'Logged out successfully' });
    clearSessionCookie(response as NextResponse);
    return response;
  } catch (error) {
    return handleError(error, 'Logout failed');
  }
}
