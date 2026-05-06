'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Globe, User, Lock, Eye, EyeOff, BookOpen, Target, TrendingUp, Shield } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Set a dummy cookie so that the protected pages don't redirect back to login
    document.cookie = "ranko_session=dummy_token; path=/; max-age=86400";
    document.cookie = "session=dummy_token; path=/; max-age=86400";

    // Route to admin if email contains admin, otherwise route to user dashboard
    if (email.toLowerCase() === 'admin' || email.toLowerCase().includes('admin@')) {
      router.push('/internal');
    } else {
      router.push('/user');
    }
  };

  const handleQuickAdminLogin = (e: React.MouseEvent) => {
    e.preventDefault();
    document.cookie = "ranko_session=dummy_token; path=/; max-age=86400";
    document.cookie = "session=dummy_token; path=/; max-age=86400";
    router.push('/internal');
  };

  const handleQuickUserLogin = (e: React.MouseEvent) => {
    e.preventDefault();
    document.cookie = "ranko_session=dummy_token; path=/; max-age=86400";
    document.cookie = "session=dummy_token; path=/; max-age=86400";
    router.push('/user');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Left Section - Branding & Features */}
      <div className="hidden md:flex flex-col w-1/2 p-12 relative bg-[#F8FAFC]">
        <div className="relative z-10 max-w-md mx-auto w-full pt-10">
          <div className="flex flex-col items-center mb-8">
            <img src="/assets/Ranko-logo.png" alt="Ranko Logo" className="w-24 h-auto mb-2" />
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
            <div className="flex gap-4 items-start">
              <div className="bg-[#1E40AF] p-3 rounded-full text-white shrink-0 shadow-sm">
                <BookOpen size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[#0F172A] text-[15px]">Study Smart</h3>
                <p className="text-[#64748B] text-sm mt-1 leading-relaxed">
                  Access high quality materials<br/>curated by experts.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="bg-[#F97316] p-3 rounded-full text-white shrink-0 shadow-sm">
                <Target size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[#0F172A] text-[15px]">Practice Better</h3>
                <p className="text-[#64748B] text-sm mt-1 leading-relaxed">
                  Attempt tests and analyze your<br/>performance in real-time.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="bg-[#16A34A] p-3 rounded-full text-white shrink-0 shadow-sm">
                <TrendingUp size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[#0F172A] text-[15px]">Achieve Your Goal</h3>
                <p className="text-[#64748B] text-sm mt-1 leading-relaxed">
                  Stay consistent and achieve<br/>your dream government job.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Background Illustration */}
        <div className="absolute bottom-0 left-0 w-[120%] pointer-events-none opacity-90 -ml-[10%]">
          <img src="/assets/login-bg.png" alt="Cityscape background" className="w-full h-auto object-cover object-bottom" />
        </div>
      </div>

      {/* Right Section - Login Form */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-8 md:p-12 relative z-10 bg-white shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.03)]">
        
        {/* Subtle Decorative Background Elements & Patterns */}
        <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-full h-full opacity-[0.03] [mask-image:radial-gradient(ellipse_at_center,black,transparent)]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
          <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-50 blur-[120px] opacity-60"></div>
          <div className="absolute bottom-[-5%] left-[-5%] w-[30%] h-[30%] rounded-full bg-orange-50/50 blur-[100px] opacity-60"></div>
        </div>

        {/* Language Selector */}
        <div className="absolute top-8 right-8 md:top-12 md:right-12">
          <button className="group flex items-center gap-2 px-4 py-2 border border-gray-100 rounded-full text-sm font-semibold text-gray-600 bg-white/50 backdrop-blur-sm hover:bg-white hover:border-gray-200 transition-all shadow-sm">
            <Globe size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
            <span>English</span>
            <svg className="w-4 h-4 text-gray-400 group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"></path></svg>
          </button>
        </div>

        <div className="w-full max-w-[440px] relative z-10">
          
          <div className="mb-12">
            <h2 className="text-[36px] font-extrabold text-[#0F172A] mb-3 tracking-tight leading-tight">Welcome Back!</h2>
            <p className="text-[#64748B] text-[16px] font-medium leading-relaxed">Login to continue your learning journey</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2.5">
              <label className="text-[13px] font-bold text-[#0F172A] ml-1 uppercase tracking-wider opacity-80">Email Address / Mobile Number</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                  <User size={20} strokeWidth={2.5} />
                </div>
                <input 
                  type="text" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address or mobile number"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 bg-gray-50/30 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-sm placeholder:text-gray-400 font-semibold shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="text-[13px] font-bold text-[#0F172A] ml-1 uppercase tracking-wider opacity-80">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                  <Lock size={20} strokeWidth={2.5} />
                </div>
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-14 py-4 rounded-2xl border border-gray-200 bg-gray-50/30 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-sm placeholder:text-gray-400 font-semibold shadow-sm"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-blue-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} strokeWidth={2} /> : <Eye size={20} strokeWidth={2} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end pr-1">
              <Link href="/forgot-password" title="Forgot Password?" className="text-sm font-bold text-blue-600 hover:text-blue-800 transition-all hover:underline underline-offset-4">
                Forgot Password?
              </Link>
            </div>

            <button 
              type="submit" 
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-2xl py-4 transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98]"
            >
              Login to Account
            </button>
          </form>

          {/* Quick Access Buttons */}
          <div className="mt-8 grid grid-cols-2 gap-4">
            <button 
              type="button"
              onClick={handleQuickAdminLogin}
              className="flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl border border-blue-100 bg-blue-50/30 hover:bg-blue-50 transition-all text-xs font-bold text-blue-700 shadow-sm active:scale-[0.98]"
            >
              <Shield size={16} />
              Admin Dashboard
            </button>
            <button 
              type="button"
              onClick={handleQuickUserLogin}
              className="flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl border border-gray-100 bg-gray-50/30 hover:bg-gray-50 transition-all text-xs font-bold text-gray-700 shadow-sm active:scale-[0.98]"
            >
              <User size={16} />
              User Portal
            </button>
          </div>

          <div className="mt-10 mb-8 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase font-bold tracking-widest">
              <span className="bg-white px-6 text-gray-400">or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button type="button" className="flex items-center justify-center gap-3 w-full py-3.5 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all text-sm font-bold text-[#0F172A] shadow-sm active:scale-[0.98]">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </button>
            <button type="button" className="flex items-center justify-center gap-3 w-full py-3.5 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all text-sm font-bold text-[#0F172A] shadow-sm active:scale-[0.98]">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.19 2.31-.88 3.5-.8 1.19.04 2.26.47 3.02 1.17-2.55 1.41-2.12 4.9.46 5.86-.71 1.83-1.74 3.93-3.06 5.94zm-3.52-14.7c.36-2.21-1.63-4.22-3.8-3.8-.4.22-1.76 1.34-1.95 3.36 2.45.28 3.73 1.87 3.73 3.46 2.22-.05 3.73-1.87 3.52-3.02z" />
              </svg>
              Apple
            </button>
          </div>

          <div className="mt-10 text-center">
            <p className="text-[#64748B] text-[15px] font-medium">
              Don&apos;t have an account? <Link href="/signup" className="text-blue-600 font-extrabold hover:underline underline-offset-4 transition-all">Sign Up Now</Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}