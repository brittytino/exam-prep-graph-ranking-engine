import { redirect } from 'next/navigation';
import { createClient } from '../../lib/supabase/server';
import Link from 'next/link';

export const metadata = {
  title: 'Dashboard — Ranko',
  description: 'Your personalized exam preparation dashboard',
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Fetch user profile + exam targets server-side
  const [userRes, examTargetsRes] = await Promise.all([
    supabase
      .from('users')
      .select('id, email, full_name, profile_picture_url')
      .eq('id', user.id)
      .single(),
    supabase
      .from('user_target_exams')
      .select('exam_id, exams(name_en, name_ta)')
      .eq('user_id', user.id)
      .limit(5),
  ]);

  const profile = userRes.data;
  const targetExams = examTargetsRes.data ?? [];
  const displayName = profile?.full_name ?? user.email?.split('@')[0] ?? 'Student';
  const hasExams = targetExams.length > 0;

  // Redirect to onboarding if no target exams selected
  if (!hasExams) {
    redirect('/onboarding');
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Navbar */}
      <nav style={{
        height: 'var(--nav-height)', position: 'sticky', top: 0, zIndex: 40,
        background: 'rgba(10,10,11,0.85)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex', alignItems: 'center',
      }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '8px',
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 'bold',
            }}>R</div>
            <span style={{ fontWeight: 700, letterSpacing: '-0.02em' }}>Ranko</span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {profile?.profile_picture_url ? (
                <img 
                  src={profile.profile_picture_url} 
                  alt="Profile"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    border: '2px solid rgba(59,130,246,0.3)',
                    objectFit: 'cover'
                  }}
                />
              ) : (
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'rgba(59,130,246,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-primary)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                }}>
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                  {displayName}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                  {user.email}
                </span>
              </div>
            </div>
            <form action="/api/auth/logout" method="POST">
              <button
                className="btn btn-secondary"
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>

      <div className="container" style={{ paddingTop: '48px', paddingBottom: '80px' }}>
        {/* Welcome header */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)',
            color: 'var(--accent-primary)', padding: '4px 12px', borderRadius: '999px',
            fontSize: '0.8rem', fontWeight: 600, marginBottom: '16px'
          }}>
            🔥 Keep your streak alive
          </div>
          <h1 style={{ marginBottom: '8px' }}>
            Good {getTimeOfDay()}, {displayName}!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
            {hasExams
              ? `Preparing for ${targetExams.length} exam${targetExams.length > 1 ? 's' : ''}`
              : 'Select your target exam to personalize your experience.'
            }
          </p>
        </div>

        {/* Exam targets or onboarding */}
        {!hasExams ? (
          <div className="glass-panel" style={{
            padding: '48px', textAlign: 'center', marginBottom: '40px',
            borderColor: 'rgba(59,130,246,0.3)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎯</div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>Choose Your Target Exam</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', maxWidth: '480px', margin: '0 auto 28px' }}>
              Tell us which Tamil Nadu competitive exam you&apos;re preparing for and we&apos;ll
              build your personalized daily sessions.
            </p>
            <Link href="/onboarding" className="btn btn-primary" style={{ padding: '14px 32px' }}>
              Choose My Exam →
            </Link>
          </div>
        ) : (
          <div className="grid-cols-3" style={{ marginBottom: '40px' }}>
            {targetExams.slice(0, 3).map((te: { exam_id: string; exams: { name_en: string; name_ta?: string }[] | { name_en: string; name_ta?: string } | null }) => {
              const examNameEn = Array.isArray(te.exams) ? te.exams[0]?.name_en : te.exams?.name_en;
              return (
              <div key={te.exam_id} className="card" style={{
                background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.08))',
                borderColor: 'rgba(59,130,246,0.2)'
              }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 600, marginBottom: '8px' }}>
                  TARGET EXAM
                </p>
                <h3 style={{ fontSize: '1.1rem' }}>{examNameEn ?? 'Exam'}</h3>
              </div>
            )})}
          </div>
        )}

        {/* Quick action cards */}
        <div className="grid-cols-3">
          <div className="card" style={{
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            border: 'none', cursor: 'pointer'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '12px' }}>⚡</div>
            <h3 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '6px' }}>Daily Test</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>
              5 questions from your weakest topics
            </p>
          </div>

          <div className="card" style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: '2rem', marginBottom: '12px' }}>📚</div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '6px' }}>Study Materials</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              PYQs, notes, and concept cards
            </p>
          </div>

          <div className="card" style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: '2rem', marginBottom: '12px' }}>📊</div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '6px' }}>My Analytics</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Accuracy, streaks, and weak areas
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
