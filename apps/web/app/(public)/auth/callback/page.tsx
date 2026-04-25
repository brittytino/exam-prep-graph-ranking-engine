'use client';

export const dynamic = 'force-dynamic';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../../lib/supabase/client';

function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState('');
  const [handled, setHandled] = useState(false);

  useEffect(() => {
    // Prevent duplicate execution in React Strict Mode (dev only double-invokes effects).
    if (handled) return;
    setHandled(true);

    const supabase = createClient();

    const code = searchParams.get('code');
    const errorParam = searchParams.get('error');
    const errorDesc = searchParams.get('error_description');

    // Handle error from Supabase (e.g. expired link)
    if (errorParam) {
      setError(
        errorDesc === 'Email link is invalid or has expired'
          ? 'This magic link has expired. Please request a new one.'
          : (errorDesc ?? 'Authentication failed. Please try again.')
      );
      return;
    }

    if (!code) {
      setError('Invalid authentication link. Please try logging in again.');
      return;
    }

    // Single clean flow: exchange code -> sync backend session -> redirect
    (async () => {
      const { error: exchErr } = await supabase.auth.exchangeCodeForSession(code);
      if (exchErr) {
        setError(
          exchErr.message?.includes('expired')
            ? 'This link has expired. Please request a new magic link.'
            : 'Authentication failed. Please try again.'
        );
        return;
      }

      // Optional backend sync: creates Ranko session cookie from Supabase access token.
      try {
        const { data } = await supabase.auth.getSession();
        const accessToken = data.session?.access_token;
        if (accessToken) {
          await fetch('/api/auth/sync', {
            method: 'POST',
            headers: { Authorization: `Bearer ${accessToken}` },
          });
        }
      } catch {
        // Non-fatal: Supabase session remains valid for web app auth.
      }

      const redirect = searchParams.get('redirect') || '/dashboard';
      router.replace(redirect);
    })();
  }, [handled, router, searchParams]);

  if (error) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: '24px', padding: '24px',
        background: 'var(--bg-primary)'
      }}>
        <div style={{
          maxWidth: '420px', width: '100%', textAlign: 'center',
          padding: '40px 32px', borderRadius: '20px',
          background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⚠️</div>
          <h2 style={{ marginBottom: '12px', fontSize: '1.4rem' }}>Link Problem</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '28px' }}>
            {error}
          </p>
          <Link href="/login" style={{
            display: 'inline-block', padding: '13px 28px', borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            color: 'white', fontWeight: 600, textDecoration: 'none'
          }}>
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', flexDirection: 'column', gap: '20px',
      background: 'var(--bg-primary)'
    }}>
      <div style={{
        width: '52px', height: '52px', borderRadius: '14px',
        background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'white', fontWeight: 'bold', fontSize: '26px',
        animation: 'pulse 1.5s ease-in-out infinite'
      }}>R</div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '6px' }}>
          Signing you in…
        </p>
        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>
          Please wait a moment
        </p>
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 0 rgba(59,130,246,0.3); }
          50% { opacity: 0.85; transform: scale(0.97); box-shadow: 0 0 0 8px rgba(59,130,246,0); }
        }
      `}</style>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'var(--bg-primary)'
      }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading…</p>
      </div>
    }>
      <AuthCallbackInner />
    </Suspense>
  );
}
