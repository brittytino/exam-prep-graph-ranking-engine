'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      const data = await res.json();
      if (data.success) {
        setStep('otp');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('இணைய இணைப்புடன் சரிபார்க்கவும்.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      if (data.success) {
        router.push('/dashboard');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('சரிபார்ப்பு தோல்வியடைந்தது.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        <div className="text-center space-y-2">
          <Link href="/" className="text-2xl font-extrabold tracking-tighter hover:opacity-80 transition-opacity">
            RANKO<span className="text-primary">.APP</span>
          </Link>
          <h2 className="text-3xl font-bold">
            {step === 'email' ? 'வரவேற்கிறோம்!' : 'குறியீட்டை உள்ளிடவும்'}
          </h2>
          <p className="text-muted-foreground">
            {step === 'email' 
              ? 'உங்கள் மின்னஞ்சல் முகவரியை உள்ளிட்டு உள்நுழையவும்.' 
              : `${email} முகவரிக்கு அனுப்பப்பட்ட 6-இலக்க குறியீட்டை உள்ளிடவும்.`}
          </p>
        </div>

        <div className="glass-card p-8 space-y-6">
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-3 rounded-lg text-center">
              {error}
            </div>
          )}

          {step === 'email' ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">மின்னஞ்சல் (Email)</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="button-primary w-full justify-center py-3 text-lg"
              >
                {loading ? 'அனுப்பப்படுகிறது...' : 'தொடரவும்'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">OTP குறியீடு</label>
                <input 
                  type="text" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  required
                  autoFocus
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-center text-2xl tracking-[0.5em] font-bold"
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="button-primary w-full justify-center py-3 text-lg"
              >
                {loading ? 'சரிபார்க்கப்படுகிறது...' : 'உள்நுழையவும்'}
              </button>
              <button 
                type="button" 
                onClick={() => setStep('email')}
                className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                மின்னஞ்சலை மாற்றவும்
              </button>
            </form>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">அல்லது</span>
            </div>
          </div>

          <button 
            onClick={() => window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`}
            className="w-full py-3 px-4 rounded-xl border border-border flex items-center justify-center gap-3 hover:bg-muted transition-all font-semibold"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google மூலம் தொடரவும்
          </button>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          தொடர்வதன் மூலம், எங்கள் <Link href="/terms" className="underline hover:text-primary transition-colors">விதிமுறைகள்</Link> மற்றும் <Link href="/privacy" className="underline hover:text-primary transition-colors">தனியுரிமைக் கொள்கையை</Link> ஏற்கிறீர்கள்.
        </p>
      </div>
    </div>
  );
}
