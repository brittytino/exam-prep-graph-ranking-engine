'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, Compass, LayoutDashboard, Home, 
  HelpCircle, ChevronDown, Quote 
} from 'lucide-react';

export default function NotFound() {
  return (
    <div className="h-screen bg-[#F8FAFC] flex flex-col font-sans overflow-hidden select-none">
      
      {/* --- Custom Navbar --- */}
      <nav className="bg-white border-b border-slate-100 h-20 px-4 md:px-8 flex items-center justify-between shrink-0 z-50">
        <div className="flex items-center gap-4 md:gap-12">
          <Link href="/" className="flex items-center gap-2">
            <img src="/assets/Qubra-logo.png" alt="Qubra" className="h-8 md:h-9 w-auto" />
            <span className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Qubra</span>
          </Link>

          <button 
            onClick={() => window.history.back()}
            className="hidden md:flex items-center gap-2 px-5 py-2.5 bg-slate-50 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors border border-slate-100"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>
        </div>

        <div className="flex items-center gap-4 md:gap-6">
          <div className="hidden lg:flex items-center gap-4 pr-6 border-r border-slate-100">
             <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                <HelpCircle size={20} />
             </div>
             <div className="text-left">
                <p className="text-[11px] font-black text-slate-900 leading-none mb-1">Need Help?</p>
                <p className="text-[10px] font-bold text-blue-600 leading-none">Visit our help center</p>
             </div>
          </div>

          <div className="flex items-center gap-3">
             <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-900">Admin</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Super Admin</p>
             </div>
             <div className="relative">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="Admin" className="w-10 h-10 rounded-xl border border-slate-100 bg-slate-50" />
                <ChevronDown size={12} className="absolute -bottom-1 -right-1 bg-white rounded-full text-slate-400 border border-slate-100" />
             </div>
          </div>
        </div>
      </nav>

      {/* --- Main Content --- */}
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-between px-6 md:px-12 lg:px-24 max-w-[1600px] mx-auto w-full relative min-h-0 py-4 md:py-0">
        
        {/* Soft Background Glow for Illustration */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[400px] md:w-[800px] h-[400px] md:h-[800px] bg-indigo-100/50 rounded-full blur-[80px] md:blur-[120px] -z-10" />

        {/* Left Column: Information */}
        <div className="w-full lg:w-[42%] space-y-4 md:space-y-6 z-10 text-center lg:text-left flex flex-col items-center lg:items-start">
           <div>
              <h2 className="text-3xl md:text-[42px] lg:text-[52px] font-black text-[#0F172A] leading-[1.1] mb-2 md:mb-4 tracking-tight">
                Oops! You&apos;ve landed <br />
                in the <span className="text-[#4F46E5] relative inline-block">
                  wrong galaxy
                  <svg className="absolute -bottom-1.5 left-0 w-full h-3" viewBox="0 0 100 20" preserveAspectRatio="none">
                    <path d="M0 15 Q 50 5 100 15" stroke="#4F46E5" strokeWidth="6" fill="none" opacity="0.6" />
                  </svg>
                </span>
              </h2>
              <p className="text-[#64748B] text-sm md:text-base lg:text-lg font-medium leading-relaxed max-w-md">
                The page you are looking for doesn&apos;t exist <br className="hidden md:block" />
                or may have been moved.
              </p>
           </div>

           {/* 404 Image Replacement */}
           <div className="flex justify-center lg:justify-start -mb-2 md:-mb-4">
              <img 
                src="/assets/404.png" 
                alt="404" 
                className="w-[180px] md:w-[260px] lg:w-[380px] h-auto drop-shadow-2xl"
              />
           </div>

           {/* Shortcuts Box */}
           <div className="bg-[#EEF2FF] p-4 md:p-5 lg:p-6 rounded-[24px] md:rounded-[32px] border border-white/50 shadow-xl shadow-indigo-100/10 max-w-md w-full">
              <div className="flex items-start gap-4">
                 <div className="w-10 md:w-12 lg:w-14 h-10 md:h-12 lg:h-14 bg-white rounded-xl md:rounded-2xl flex items-center justify-center text-indigo-600 shrink-0 shadow-sm">
                    <Compass size={20} className="md:hidden" />
                    <Compass size={24} className="hidden md:block" />
                 </div>
                 <div className="text-left">
                    <h4 className="text-sm md:text-base lg:text-lg font-black text-[#0F172A] mb-1 leading-none pt-1">Let&apos;s get you back on track!</h4>
                    <p className="text-[10px] md:text-xs lg:text-sm font-bold text-[#64748B] leading-relaxed">
                      Here are some useful shortcuts to <br className="hidden md:block" />
                      help you find your way.
                    </p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4 md:mt-6">
                 <Link href="/user" className="flex items-center justify-center gap-2 px-3 md:px-4 py-2.5 md:py-3.5 bg-[#4F46E5] text-white rounded-xl md:rounded-2xl font-bold text-[11px] md:text-[13px] shadow-xl shadow-indigo-200 hover:bg-[#4338CA] transition-all active:scale-95">
                    <LayoutDashboard size={14} className="md:hidden" />
                    <LayoutDashboard size={16} className="hidden md:block" />
                    Dashboard
                 </Link>
                 <Link href="/" className="flex items-center justify-center gap-2 px-3 md:px-4 py-2.5 md:py-3.5 bg-white text-[#0F172A] rounded-xl md:rounded-2xl font-bold text-[11px] md:text-[13px] border border-[#E2E8F0] hover:bg-slate-50 transition-all active:scale-95 shadow-sm">
                    <Home size={14} className="md:hidden" />
                    <Home size={16} className="hidden md:block" />
                    Home
                 </Link>
              </div>

              <div className="mt-4 md:mt-6 pt-4 md:pt-5 border-t border-slate-300 flex items-center justify-center gap-3">
                 <div className="h-px bg-slate-300 flex-1" />
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">or</span>
                 <div className="h-px bg-slate-300 flex-1" />
              </div>

              <button className="w-full mt-4 md:mt-5 flex items-center justify-center gap-2 md:gap-3 text-[#4F46E5] font-black text-[10px] md:text-xs lg:text-sm uppercase tracking-widest hover:gap-4 md:hover:gap-5 transition-all">
                 <HelpCircle size={14} className="md:hidden" />
                 <HelpCircle size={16} className="hidden md:block" />
                 Visit Help Center
              </button>
           </div>
        </div>

        {/* Right Column: Illustration */}
        <div className="w-full lg:w-[58%] flex justify-center lg:justify-end relative items-center lg:h-full mt-6 lg:mt-0">
           <img 
              src="/assets/404Character.png" 
              alt="404 Illustration" 
              className="w-full max-w-[280px] md:max-w-[450px] lg:max-w-[850px] h-auto object-contain relative z-10 lg:-mr-8"
           />
           {/* Decorative elements */}
           <div className="absolute top-1/4 left-10 w-4 h-4 bg-indigo-200 rounded-full opacity-40 hidden md:block" />
           <div className="absolute bottom-1/4 right-20 w-3 h-3 bg-purple-200 rounded-full opacity-30 hidden md:block" />
        </div>
      </main>

      {/* --- Quote Banner --- */}
      <footer className="h-16 md:h-20 shrink-0 flex items-center justify-center px-4 md:px-8 pb-2 md:pb-4">
         <div className="bg-white/90 backdrop-blur-md px-6 md:px-10 py-2.5 md:py-3.5 rounded-xl md:rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3 md:gap-4">
            <div className="text-indigo-600">
               <Quote size={16} className="md:hidden" fill="currentColor" />
               <Quote size={18} className="hidden md:block" fill="currentColor" />
            </div>
            <p className="text-[10px] md:text-xs lg:text-sm font-bold text-[#0F172A] text-center">
               The best way to find something new is to get a little lost.
            </p>
         </div>
      </footer>
    </div>
  );
}
