import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import SignOutButton from './sign-out-button';

export const metadata = {
  title: 'Dashboard — Ranko',
  description: 'Your personalized exam preparation dashboard',
};

interface TargetExam {
  id: string;
  name_en: string;
  name_ta?: string;
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ranko_session")?.value;

  if (!token) redirect('/login');

  const apiUrl = process.env.INTERNAL_API_URL || 'http://localhost:3001';

  // Fetch dashboard data
  const res = await fetch(`${apiUrl}/api/dashboard`, {
    headers: {
      Cookie: `ranko_session=${token}`,
    },
    cache: 'no-store', // Always fetch fresh data for dashboard
  });

  const dashboardRes = await res.json();

  if (res.status === 401) {
    redirect('/login');
  }

  if (dashboardRes.data?.onboarding_required) {
    redirect('/onboarding');
  }

  // Fetch user profile
  const profileRes = await fetch(`${apiUrl}/api/auth/me`, {
    headers: {
      Cookie: `ranko_session=${token}`,
    },
    cache: 'no-store',
  });
  
  const profileData = await profileRes.json();
  const profile = profileData.profile || {};
  const targetExams = (dashboardRes.data?.targetExams ?? []) as TargetExam[];
  const displayName = profile?.full_name ?? profile?.email?.split('@')[0] ?? 'Student';
  const hasExams = targetExams.length > 0;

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
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '8px',
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 'bold',
            }}>R</div>
            <span style={{ fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>Ranko</span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {profile?.profile_picture_url ? (
                <Image 
                  src={profile.profile_picture_url} 
                  alt="Profile"
                  width={36}
                  height={36}
                  style={{
                    borderRadius: '50%',
                    border: '2px solid rgba(59,130,246,0.3)',
                    objectFit: 'cover'
                  }}
                  unoptimized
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
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {displayName}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                  {profile.email}
                </span>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>
      </nav>

      {/* Dashboard Content */}
      <main className="container" style={{ paddingTop: '48px', paddingBottom: '80px', animation: 'fadeIn 0.5s ease-out' }}>
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .hover-glow {
            transition: all 0.3s ease;
          }
          .hover-glow:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 30px rgba(59,130,246,0.15);
            border-color: rgba(59,130,246,0.4) !important;
          }
          .hero-gradient-text {
            background: linear-gradient(135deg, #FFFFFF 0%, #A1A1AA 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
        `}</style>
        {/* Welcome header */}
        <div style={{ marginBottom: '56px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'linear-gradient(90deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))',
            border: '1px solid rgba(59,130,246,0.2)',
            color: 'var(--accent-primary)', padding: '6px 16px', borderRadius: '999px',
            fontSize: '0.85rem', fontWeight: 600, marginBottom: '20px',
            boxShadow: '0 0 20px rgba(59,130,246,0.05)',
          }}>
            <span style={{ animation: 'pulse 2s infinite' }}>🔥</span> Keep your streak alive
          </div>
          <h1 className="hero-gradient-text" style={{ marginBottom: '12px', fontSize: 'clamp(2rem, 5vw, 3rem)' }}>
            Good {getTimeOfDay()}, <span style={{ color: 'var(--accent-primary)', WebkitTextFillColor: 'var(--accent-primary)' }}>{displayName}</span>!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px' }}>
            {hasExams
              ? `You are preparing for ${targetExams.length} target exam${targetExams.length > 1 ? 's' : ''}. Let's make today count.`
              : 'Select your target exam to personalize your experience.'
            }
          </p>
        </div>

        {/* Exam targets */}
        <div className="grid-cols-3" style={{ marginBottom: '56px' }}>
          {targetExams.slice(0, 3).map((te) => {
            const examNameEn = te.name_en;
            return (
              <div key={te.id} className="card hover-glow" style={{
                background: 'linear-gradient(145deg, rgba(59,130,246,0.05) 0%, rgba(139,92,246,0.05) 100%)',
                borderColor: 'rgba(59,130,246,0.15)',
                position: 'relative',
                overflow: 'hidden',
              }}>
                <div style={{
                  position: 'absolute', top: 0, right: 0, width: '100px', height: '100px',
                  background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)',
                  transform: 'translate(30%, -30%)'
                }}></div>
                <p style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 700, marginBottom: '8px', letterSpacing: '0.05em' }}>
                  TARGET EXAM
                </p>
                <h3 style={{ fontSize: '1.15rem', lineHeight: 1.4 }}>{examNameEn ?? 'Exam'}</h3>
              </div>
            );
          })}
        </div>

        {/* Quick action cards */}
        <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Continue Learning</h2>
        <div className="grid-cols-3">
          <Link href="/daily" className="card hover-glow" style={{
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            border: 'none', cursor: 'pointer', textDecoration: 'none', display: 'block',
            position: 'relative', overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute', right: '-10%', bottom: '-20%', fontSize: '8rem', opacity: 0.1,
              transform: 'rotate(-15deg)', pointerEvents: 'none'
            }}>⚡</div>
            <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>⚡</div>
            <h3 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '8px' }}>Daily Test</h3>
            <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              5 carefully selected questions from your weakest topics to build consistency.
            </p>
          </Link>

          <Link href="/materials" className="card hover-glow" style={{ cursor: 'pointer', textDecoration: 'none', display: 'block' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>📚</div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Study Materials</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Access syllabus-mapped content, PYQs, detailed notes, and concept cards.
            </p>
          </Link>

          <Link href="/analytics" className="card hover-glow" style={{ cursor: 'pointer', textDecoration: 'none', display: 'block' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>📊</div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>My Analytics</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Track your accuracy, streak progression, and uncover hidden weak areas.
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
