'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../lib/supabase/client';

interface Exam {
  id: string;
  code: string;
  name_ta: string;
  name_en: string;
  sort_order: number;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    const initialize = async () => {
      const supabase = createClient();

      // Verify Supabase session on web app
      try {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData.user) {
          router.replace('/login');
          return;
        }

        // Get the access token for API calls
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        if (token) {
          setAccessToken(token);

          // Sync user to backend (ensures public.users row exists)
          try {
            await fetch('/api/auth/sync', {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}` },
            });
          } catch {
            // Non-fatal — continue with onboarding
          }
        }
      } catch {
        router.replace('/login');
        return;
      }

      // Fetch exams list
      try {
        const res = await fetch('/api/exams');
        if (!res.ok) throw new Error('Failed to fetch exams');
        const data = await res.json();
        setExams(data.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load exams');
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [router]);

  const handleSelectExam = (examId: string) => {
    setSelectedExamId(examId);
    setError(''); // Clear any previous error when user selects
  };

  const handleConfirm = async () => {
    if (!selectedExamId || !accessToken) return;

    setSaving(true);
    setError('');

    try {
      // Use the backend API endpoint which uses Service Role key
      // This ensures user row exists and bypasses RLS FK issues
      const res = await fetch('/api/onboarding/select-exam', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ exam_id: selectedExamId }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result?.error?.message || 'Failed to save exam selection'
        );
      }

      // Redirect to dashboard
      router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save selection');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-primary)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 'bold', fontSize: '24px',
            margin: '0 auto 16px', animation: 'pulse 1.5s ease-in-out infinite'
          }}>R</div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading exams...</p>
          <style>{`
            @keyframes pulse {
              0%, 100% { opacity: 1; transform: scale(1); }
              50% { opacity: 0.7; transform: scale(0.95); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      background: 'radial-gradient(circle at 20% 30%, rgba(59,130,246,0.08), transparent 40%), radial-gradient(circle at 80% 70%, rgba(139,92,246,0.08), transparent 40%), var(--bg-primary)'
    }}>
      <div style={{ width: '100%', maxWidth: '600px' }}>
        {/* Header */}
        <div style={{ marginBottom: '48px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '32px', textDecoration: 'none' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 'bold', fontSize: '22px',
              boxShadow: '0 8px 24px rgba(59,130,246,0.3)'
            }}>R</div>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>Ranko</span>
          </Link>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 800,
            lineHeight: 1.2,
            marginBottom: '12px',
          }}>
            Choose your target exam
          </h1>
          <p style={{
            fontSize: '1rem',
            color: 'var(--text-secondary)',
            marginBottom: '24px',
          }}>
            Select which Tamil Nadu exam you&apos;re preparing for. You can change this anytime.
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            padding: '16px',
            marginBottom: '24px',
            backgroundColor: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '12px',
            color: 'rgb(239,68,68)',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* No exams fallback */}
        {exams.length === 0 && !error && (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            background: 'rgba(255,255,255,0.02)',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            marginBottom: '24px',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📋</div>
            <p style={{ color: 'var(--text-secondary)' }}>
              No exams available yet. Please check back later.
            </p>
          </div>
        )}

        {/* Exams Grid */}
        <div style={{ display: 'grid', gap: '12px', marginBottom: '32px' }}>
          {exams.map((exam) => {
            const isSelected = selectedExamId === exam.id;
            return (
              <button
                key={exam.id}
                id={`exam-${exam.code}`}
                onClick={() => handleSelectExam(exam.id)}
                style={{
                  padding: '20px 20px',
                  border: isSelected ? '2px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.1)',
                  backgroundColor: isSelected ? 'rgba(59,130,246,0.08)' : 'rgba(255,255,255,0.02)',
                  borderRadius: '16px',
                  cursor: 'pointer',
                  transition: 'all 200ms ease',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  width: '100%',
                  color: 'inherit',
                  fontFamily: 'inherit',
                  outline: 'none',
                  transform: isSelected ? 'scale(1.01)' : 'scale(1)',
                  boxShadow: isSelected ? '0 4px 20px rgba(59,130,246,0.15)' : 'none',
                }}
              >
                {/* Radio indicator */}
                <div style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  border: isSelected ? 'none' : '2px solid rgba(255,255,255,0.3)',
                  backgroundColor: isSelected ? 'var(--accent-primary)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all 200ms ease',
                }}>
                  {isSelected && <span style={{ color: 'white', fontSize: '12px', lineHeight: 1 }}>✓</span>}
                </div>

                {/* Exam info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px', color: 'var(--text-primary)' }}>
                    {exam.name_en}
                  </div>
                  <div style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    fontFamily: 'var(--font-noto-tamil), sans-serif',
                  }}>
                    {exam.name_ta}
                  </div>
                </div>

                {/* Exam code badge */}
                <div style={{
                  padding: '4px 10px',
                  borderRadius: '8px',
                  background: isSelected ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.05)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: isSelected ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                  letterSpacing: '0.05em',
                  flexShrink: 0,
                }}>
                  {exam.code}
                </div>
              </button>
            );
          })}
        </div>

        {/* Action buttons */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '16px',
        }}>
          <Link href="/dashboard" id="skip-onboarding" style={{
            padding: '14px 24px',
            backgroundColor: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            textDecoration: 'none',
            textAlign: 'center',
            color: 'var(--text-primary)',
            fontWeight: 600,
            transition: 'all 200ms ease',
            cursor: 'pointer',
            fontSize: '1rem',
          }}>
            Skip for now
          </Link>

          <button
            id="onboarding-continue"
            onClick={handleConfirm}
            disabled={!selectedExamId || saving}
            style={{
              padding: '14px 24px',
              backgroundColor: selectedExamId && !saving ? 'var(--accent-primary)' : 'rgba(59,130,246,0.3)',
              border: 'none',
              borderRadius: '12px',
              color: 'white',
              fontWeight: 600,
              cursor: selectedExamId && !saving ? 'pointer' : 'not-allowed',
              transition: 'all 200ms ease',
              fontSize: '1rem',
              boxShadow: selectedExamId && !saving ? '0 4px 16px rgba(59,130,246,0.3)' : 'none',
            }}
          >
            {saving ? 'Saving...' : 'Continue →'}
          </button>
        </div>

        {/* Responsive styles */}
        <style>{`
          @media (max-width: 640px) {
            h1 { font-size: 1.5rem !important; }
          }
        `}</style>
      </div>
    </div>
  );
}
