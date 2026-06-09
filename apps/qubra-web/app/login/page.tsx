'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Globe, User, Lock, Eye, EyeOff, BookOpen, Target, TrendingUp,
  Shield, ArrowLeft, CheckCircle, Loader2, AlertCircle,
} from 'lucide-react';

type Step = 'credentials' | 'otp' | 'success';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function LoginPage() {
  const router = useRouter();

  // Form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // UI state
  const [step, setStep] = useState<Step>('credentials');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ── Helpers ──────────────────────────────────────────────────────────────

  const clearError = () => setError('');

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value);
    clearError();
  };

  // ── Step 1b: User — request OTP ─────────────────────────────────────────

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !/\S+@\S+\.\S+/.test(username.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: username.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error?.message || data?.error || 'Failed to send OTP');
      }

      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: User — verify OTP ────────────────────────────────────────────

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('Please enter the 6-digit code sent to your email.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: username.trim(), otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error?.message || data?.error || 'Invalid OTP');
      }

      if (process.env.NEXT_PUBLIC_IS_MOBILE === "true") {
        const { Storage } = await import('../../lib/storage');
        const token = data?.data?.token || data?.token;
        if (token) {
          await Storage.set("rk_session_token", token);
        }
      }

      const role = data?.data?.user?.role || data?.user?.role;
      setStep('success');
      setTimeout(() => {
        if (role === 'admin') router.replace('/internal');
        else router.replace('/user');
      }, 600);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    setError('');
    setOtp('');
    try {
      const res = await fetch(`${API_URL}/api/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: username.trim() }),
      });
      if (!res.ok) throw new Error('Failed to resend OTP');
    } catch {
      setError('Could not resend OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Google OAuth ─────────────────────────────────────────────────────────

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/api/auth/google`;
  };

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row overflow-hidden font-sans">

      {/* ── Left – Branding ────────────────────────────────────────────── */}
      <div className="hidden md:flex flex-col w-1/2 p-12 relative bg-[#F8FAFC]">
        <div className="relative z-10 max-w-md mx-auto w-full pt-10">
          <div className="flex flex-col items-center mb-8">
            <img src="/assets/Qubra-logo.png" alt="Qubra Logo" className="w-24 h-auto mb-2" />
            <div className="flex items-center gap-2 text-sm font-bold tracking-widest text-[#1E3A8A]">
              <span>PREPARE</span>
              <span className="text-orange-500">•</span>
              <span>PRACTICE</span>
              <span className="text-orange-500">•</span>
              <span>SUCCEED</span>
            </div>

            <div className="flex items-center gap-4 my-8 w-full">
              <div className="h-px bg-orange-400 flex-1"></div>
              <span className="text-[#1E3A8A] font-medium text-[15px]">Your Government Exam Partner</span>
              <div className="h-px bg-orange-400 flex-1"></div>
            </div>
          </div>

          <div className="space-y-8 pl-4">
            {[
              { icon: <BookOpen size={20} />, color: '#1E40AF', title: 'Study Smart', desc: 'Access high quality materials\ncurated by experts.' },
              { icon: <Target size={20} />, color: '#F97316', title: 'Practice Better', desc: 'Attempt tests and analyze your\nperformance in real-time.' },
              { icon: <TrendingUp size={20} />, color: '#16A34A', title: 'Achieve Your Goal', desc: 'Stay consistent and achieve\nyour dream government job.' },
            ].map(({ icon, color, title, desc }) => (
              <div key={title} className="flex gap-4 items-start">
                <div className="p-3 rounded-full text-white shrink-0 shadow-sm" style={{ backgroundColor: color }}>{icon}</div>
                <div>
                  <h3 className="font-bold text-[#0F172A] text-[15px]">{title}</h3>
                  <p className="text-[#64748B] text-sm mt-1 leading-relaxed whitespace-pre-line">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 w-[120%] pointer-events-none opacity-90 -ml-[10%]">
          <img src="/assets/login-bg.png" alt="Cityscape background" className="w-full h-auto object-cover object-bottom" />
        </div>
      </div>

      {/* ── Right – Auth Panel ─────────────────────────────────────────── */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-8 md:p-12 relative z-10 bg-white shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.03)]">

        {/* Background decorations */}
        <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-full h-full opacity-[0.03] [mask-image:radial-gradient(ellipse_at_center,black,transparent)]"
            style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-50 blur-[120px] opacity-60" />
          <div className="absolute bottom-[-5%] left-[-5%] w-[30%] h-[30%] rounded-full bg-orange-50/50 blur-[100px] opacity-60" />
        </div>

        {/* Language selector */}
        <div className="absolute top-8 right-8 md:top-12 md:right-12">
          <button className="group flex items-center gap-2 px-4 py-2 border border-gray-100 rounded-full text-sm font-semibold text-gray-600 bg-white/50 backdrop-blur-sm hover:bg-white hover:border-gray-200 transition-all shadow-sm">
            <Globe size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
            <span>English</span>
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        <div className="w-full max-w-[440px] relative z-10">

          {/* ── SUCCESS STATE ── */}
          {step === 'success' && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-50 mb-6 animate-bounce">
                <CheckCircle size={40} className="text-green-500" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#0F172A] mb-2">You&apos;re in!</h2>
              <p className="text-[#64748B]">Redirecting to your dashboard…</p>
            </div>
          )}

          {/* ── OTP STEP ── */}
          {step === 'otp' && (
            <>
              <button
                onClick={() => { setStep('credentials'); setOtp(''); clearError(); }}
                className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-blue-600 transition-colors mb-8"
              >
                <ArrowLeft size={16} /> Back
              </button>

              <div className="mb-10">
                <h2 className="text-[32px] font-extrabold text-[#0F172A] mb-2 tracking-tight leading-tight">
                  Check your email
                </h2>
                <p className="text-[#64748B] text-[15px] font-medium leading-relaxed">
                  We sent a 6-digit code to <span className="font-bold text-[#0F172A]">{username}</span>
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-5">
                {/* OTP input */}
                <div className="space-y-2.5">
                  <label className="text-[13px] font-bold text-[#0F172A] ml-1 uppercase tracking-wider opacity-80">
                    6-Digit Code
                  </label>
                  <input
                    id="otp-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '')); clearError(); }}
                    placeholder="Enter 6-digit OTP"
                    autoFocus
                    className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50/30 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-lg tracking-[0.35em] placeholder:tracking-normal placeholder:text-gray-400 font-bold text-center shadow-sm"
                  />
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-600 text-sm font-semibold bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                    <AlertCircle size={16} className="shrink-0" />
                    {error}
                  </div>
                )}

                <button
                  id="verify-otp-btn"
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-2xl py-4 transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  {loading ? <><Loader2 size={18} className="animate-spin" /> Verifying…</> : 'Verify & Continue →'}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-[#64748B]">
                Didn&apos;t receive it?{' '}
                <button
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="text-blue-600 font-extrabold hover:underline underline-offset-4 disabled:opacity-50"
                >
                  Resend code
                </button>
              </p>
            </>
          )}

          {/* ── CREDENTIALS STEP ── */}
          {step === 'credentials' && (
            <>
              <div className="mb-10">
                <h2 className="text-[36px] font-extrabold text-[#0F172A] mb-3 tracking-tight leading-tight">
                  Welcome Back!
                </h2>
                <p className="text-[#64748B] text-[16px] font-medium leading-relaxed">
                  Login to continue your learning journey
                </p>
              </div>

              <form
                id="login-form"
                onSubmit={handleRequestOtp}
                className="space-y-5"
              >
                {/* Username / Email */}
                <div className="space-y-2.5">
                  <label className="text-[13px] font-bold text-[#0F172A] ml-1 uppercase tracking-wider opacity-80">
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                      <User size={20} strokeWidth={2.5} />
                    </div>
                    <input
                      id="username-input"
                      type="text"
                      value={username}
                      onChange={handleUsernameChange}
                      placeholder="Enter your email address"
                      autoComplete="username"
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 bg-gray-50/30 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-sm placeholder:text-gray-400 font-semibold shadow-sm"
                    />
                  </div>
                </div>

                <button
                  id="login-submit-btn"
                  type="submit"
                  disabled={loading || !username.trim()}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-2xl py-4 transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  {loading
                    ? <><Loader2 size={18} className="animate-spin" /> Sending code…</>
                    : 'Send OTP Code →'
                  }
                </button>
              </form>

              {/* Divider */}
              <div className="mt-8 mb-6 relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-100" />
                </div>
                <div className="relative flex justify-center text-xs uppercase font-bold tracking-widest">
                  <span className="bg-white px-6 text-gray-400">or continue with</span>
                </div>
              </div>

              {/* Google OAuth */}
              <button
                id="google-login-btn"
                type="button"
                onClick={handleGoogleLogin}
                className="flex items-center justify-center gap-3 w-full py-3.5 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all text-sm font-bold text-[#0F172A] shadow-sm active:scale-[0.98]"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Continue with Google
              </button>

              <div className="mt-8 text-center">
                <p className="text-[#64748B] text-[15px] font-medium">
                  Don&apos;t have an account?{' '}
                  <Link href="/signup" className="text-blue-600 font-extrabold hover:underline underline-offset-4 transition-all">
                    Sign Up Now
                  </Link>
                </p>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}