import Link from 'next/link';

export function Navbar() {
  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      width: '100%',
      height: 'var(--nav-height)',
      zIndex: 50,
      background: 'rgba(10, 10, 11, 0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-subtle)',
      display: 'flex',
      alignItems: 'center',
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 'bold', fontSize: '18px',
          }}>R</div>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Ranko</span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
          <div style={{
            display: 'flex', gap: '28px',
            opacity: 0.85, fontSize: '0.95rem', fontWeight: 500,
          }}>
            <Link href="#exams">Exams</Link>
            <Link href="#features">Features</Link>
            <Link href="#pricing">Pricing</Link>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Link href="/login" style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Log in
            </Link>
            <Link href="/login" className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '0.9rem' }}>
              Get Started Free
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
