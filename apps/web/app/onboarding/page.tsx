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
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const initialize = async () => {
      const supabase = createClient();

      // Verify Supabase session on web app
      try {
        const { data, error: userError } = await supabase.auth.getUser();
        if (userError || !data.user) {
          router.replace('/login');
          return;
        }
        setUserId(data.user.id);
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
  };

  const handleConfirm = async () => {
    if (!selectedExamId || !userId) return;

    setSaving(true);
    setError('');

    try {
      const supabase = createClient();

      // Persist selection directly in Supabase (RLS-scoped to auth user)
      const { error: saveError } = await supabase
        .from('user_target_exams')
        .upsert([{ user_id: userId, exam_id: selectedExamId }], {
          onConflict: 'user_id,exam_id',
        });

      if (saveError) {
        throw new Error(saveError.message || 'Failed to save exam selection');
      }

      // Optional backend sync for ranko_session cookie
      const { data } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      if (accessToken) {
        await fetch('/api/auth/sync', {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
        });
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
          <div style={{ fontSize: '2rem', marginBottom: '16px' }}>⏳</div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading exams...</p>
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
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 'bold', fontSize: '22px',
              boxShadow: '0 8px 24px rgba(59,130,246,0.3)'
            }}>R</div>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Ranko</span>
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
            Select which Tamil Nadu exam you're preparing for. You can change this anytime.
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
          }}>
            {error}
          </div>
        )}

        {/* Exams Grid */}
        <div style={{ display: 'grid', gap: '16px', marginBottom: '32px' }}>
          {exams.map((exam) => {
            const isSelected = selectedExamId === exam.id;
            return (
              <button
                key={exam.id}
                onClick={() => handleSelectExam(exam.id)}
                style={{
                  padding: '24px 20px',
                  border: isSelected ? '2px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.1)',
                  backgroundColor: isSelected ? 'rgba(59,130,246,0.08)' : 'rgba(255,255,255,0.02)',
                  borderRadius: '16px',
                  cursor: 'pointer',
                  transition: 'all 200ms ease',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    (e.target as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.04)';
                    (e.target as HTMLElement).style.borderColor = 'rgba(255,255,255,0.2)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    (e.target as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.02)';
                    (e.target as HTMLElement).style.borderColor = 'rgba(255,255,255,0.1)';
                  }
                }}
              >
                {/* Radio indicator */}
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  border: isSelected ? 'none' : '2px solid rgba(255,255,255,0.3)',
                  backgroundColor: isSelected ? 'var(--accent-primary)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {isSelected && <span style={{ color: 'white', fontSize: '12px' }}>✓</span>}
                </div>

                {/* Exam info */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '4px' }}>
                    {exam.name_en}
                  </div>
                  <div style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                  }}>
                    {exam.name_ta}
                  </div>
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
          <Link href="/dashboard" style={{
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
          }}
          onMouseEnter={(e) => {
            (e.target as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.08)';
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.05)';
          }}
          >
            Skip for now
          </Link>

          <button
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
            }}
            onMouseEnter={(e) => {
              if (selectedExamId && !saving) {
                (e.target as HTMLElement).style.backgroundColor = 'var(--accent-secondary)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedExamId && !saving) {
                (e.target as HTMLElement).style.backgroundColor = 'var(--accent-primary)';
              }
            }}
          >
            {saving ? 'Saving...' : 'Continue →'}
          </button>
        </div>

        {/* Responsive grid for mobile */}
        <style>{`
          @media (max-width: 640px) {
            @media (max-width: 640px) {
              h1 {
                font-size: 1.5rem !important;
              }
            }
          }
        `}</style>
      </div>
    </div>
  );
}
