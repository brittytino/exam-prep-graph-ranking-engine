export function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--border-subtle)',
      padding: '64px 0 32px',
      marginTop: '80px',
      background: 'var(--bg-secondary)'
    }}>
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
        <div className="grid-cols-4">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '6px',
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '14px'
              }}>R</div>
              <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Ranko</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              India&apos;s premium testing &amp; learning platform tailored for competitive exams.
            </p>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ fontSize: '1rem', marginBottom: '8px' }}>Exams</h4>
            <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>TNPSC Group 4</a>
            <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>TNUSRB SI</a>
            <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>TRB Custom</a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ fontSize: '1rem', marginBottom: '8px' }}>Company</h4>
            <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>About</a>
            <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Creators</a>
            <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Contact</a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ fontSize: '1rem', marginBottom: '8px' }}>Legal</h4>
            <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Privacy Policy</a>
            <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Terms of Service</a>
          </div>
        </div>
        
        <div style={{ 
          borderTop: '1px solid var(--border-subtle)', 
          paddingTop: '32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: 'var(--text-tertiary)',
          fontSize: '0.85rem'
        }}>
          <p>© {new Date().getFullYear()} Ranko Learning. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
