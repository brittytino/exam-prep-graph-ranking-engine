'use client';

export const dynamic = 'force-dynamic';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState('');

  useEffect(() => {
    // Dynamically import to avoid SSR evaluation without env vars
    const { createBrowserClient } = require('@supabase/ssr');
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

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

    // Single clean flow: exchange code → sync backend → redirect
    supabase.auth.exchangeCodeForSession(code)
      .then(async ({ error: exchErr }: { error: { message?: string } | null }) => {
        if (exchErr) {
          setError(
            exchErr.message?.includes('expired')
              ? 'This link has expired. Please request a new magic link.'
              : 'Authentication failed. Please try again.'
          );
          return;
        }

        // Sync with Ranko backend to issue ranko_session cookie
        try {
          await fetch('/api/auth/callback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, targetExamIds: [] }),
          });
        } catch {
          // Non-fatal: Supabase session is still valid even if backend sync fails
          console.warn('Backend session sync failed — Supabase session is still valid');
        }

        const redirect = searchParams.get('redirect') || '/dashboard';
        router.replace(redirect);
      });
  }, [router, searchParams]);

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
