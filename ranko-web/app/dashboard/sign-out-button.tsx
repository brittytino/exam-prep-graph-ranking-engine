'use client';

import { useRouter } from 'next/navigation';

export default function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`, { 
        method: 'POST',
        credentials: 'include' 
      });
    } catch {
      // Non-fatal
    }

    router.replace('/login');
  }

  return (
    <button
      id="sign-out-button"
      onClick={handleSignOut}
      style={{
        padding: '8px 16px',
        fontSize: '0.85rem',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px',
        color: 'var(--text-primary)',
        cursor: 'pointer',
        fontWeight: 500,
        transition: 'all 200ms ease',
      }}
    >
      Sign out
    </button>
  );
}
