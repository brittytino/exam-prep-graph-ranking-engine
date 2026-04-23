'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import Link from 'next/link';

// Lazy-initialized inside handlers to avoid SSR evaluation without env vars
function getSupabase() {
  const { createBrowserClient } = require('@supabase/ssr');
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.toLowerCase().trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        shouldCreateUser: true,
      },
    });

    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    setError('');

    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px',
      background: 'radial-gradient(circle at 20% 30%, rgba(59,130,246,0.08), transparent 40%), radial-gradient(circle at 80% 70%, rgba(139,92,246,0.08), transparent 40%), var(--bg-primary)'
    }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 'bold', fontSize: '22px',
              boxShadow: '0 8px 24px rgba(59,130,246,0.3)'
            }}>R</div>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Ranko</span>
          </Link>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.95rem' }}>
            Sign in to continue learning
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '32px' }}>
          {sent ? (
            /* ── Success: magic link sent ─── */
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '50%',
                background: 'rgba(16,185,129,0.1)',
                border: '1px solid rgba(16,185,129,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px', fontSize: '24px'
              }}>✉️</div>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '12px' }}>Check your email</h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
                We sent a magic link to{' '}
                <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>.
                Click it to sign in instantly — no password needed.
              </p>
              <button
                onClick={() => setSent(false)}
                className="btn btn-secondary"
                style={{ width: '100%', padding: '12px' }}
              >
                Use a different email
              </button>
            </div>
          ) : (
            <>
              {/* ── Google Sign‑In (Primary) ─── */}
              <button
                onClick={handleGoogle}
                disabled={googleLoading || loading}
                style={{
                  width: '100%', padding: '14px', borderRadius: '12px',
                  background: 'white', color: '#111',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: '12px', fontWeight: 600, fontSize: '1rem',
                  cursor: 'pointer', transition: 'opacity 0.2s',
                  opacity: googleLoading ? 0.7 : 1,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                }}
              >
                {googleLoading ? (
                  <span style={{ fontSize: '0.9rem' }}>Redirecting…</span>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continue with Google
                  </>
                )}
              </button>

              {/* Divider */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                margin: '24px 0', color: 'var(--text-tertiary)', fontSize: '0.85rem'
              }}>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
                or continue with email
                <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
              </div>

              {/* ── Magic Link Form ─── */}
              <form onSubmit={handleMagicLink} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label
                    htmlFor="email"
                    style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '8px' }}
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    style={{
                      width: '100%', padding: '12px 14px', fontSize: '1rem',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '10px', color: 'var(--text-primary)',
                      outline: 'none', boxSizing: 'border-box'
                    }}
                  />
                </div>

                {error && (
                  <p style={{
                    color: 'var(--semantic-danger)', fontSize: '0.875rem',
                    padding: '10px 14px', borderRadius: '8px',
                    background: 'rgba(239,68,68,0.1)',
                    border: '1px solid rgba(239,68,68,0.2)'
                  }}>
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !email}
                  style={{
                    width: '100%', padding: '14px', fontSize: '1rem',
                    fontWeight: 600, borderRadius: '10px', border: 'none',
                    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                    color: 'white', cursor: 'pointer',
                    opacity: (loading || !email) ? 0.6 : 1,
                    transition: 'opacity 0.2s'
                  }}
                >
                  {loading ? 'Sending magic link…' : 'Send Magic Link →'}
                </button>
              </form>
            </>
          )}
        </div>

        <p style={{
          textAlign: 'center', marginTop: '24px',
          color: 'var(--text-tertiary)', fontSize: '0.8rem', lineHeight: 1.7
        }}>
          By continuing, you agree to our{' '}
          <Link href="/terms" style={{ color: 'var(--text-secondary)' }}>Terms of Service</Link>
          {' '}and{' '}
          <Link href="/privacy" style={{ color: 'var(--text-secondary)' }}>Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
