'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ArrowRight, Star, CheckCircle, Play, Sparkles } from 'lucide-react';

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const mobileMockupRef = useRef<HTMLDivElement>(null);

  // GSAP Animation for the mobile mockup floating effect
  useEffect(() => {
    if (mobileMockupRef.current) {
      gsap.to(mobileMockupRef.current, {
        y: -20,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      });
    }
  }, []);

  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 150]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  return (
    <div className="min-h-screen bg-[#FAFBFF] font-sans overflow-x-hidden selection:bg-blue-200 selection:text-blue-900">
      
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <motion.div 
          style={{ y: y1 }}
          className="absolute -top-[10%] -left-[10%] w-[500px] h-[500px] rounded-full bg-blue-400/20 blur-[120px]"
        />
        <motion.div 
          style={{ y: y2 }}
          className="absolute top-[20%] -right-[10%] w-[600px] h-[600px] rounded-full bg-purple-400/20 blur-[120px]"
        />
      </div>

      {/* Navbar */}
      <motion.nav 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 w-full z-50 transition-all duration-300 bg-white/70 backdrop-blur-xl border-b border-white/20 shadow-sm"
      >
        <div className="max-w-[1400px] mx-auto px-6 h-24 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300">
              R
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-[#0F172A]">Ranko</span>
          </Link>
          
          <div className="hidden lg:flex items-center gap-10">
            {['Home', 'Courses', 'Mock Tests', 'Results', 'About Us'].map((item, i) => (
              <Link 
                key={item} 
                href={`#${item.toLowerCase()}`}
                className="text-[15px] font-semibold text-[#475569] hover:text-[#4F46E5] transition-colors relative after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-0.5 after:bg-[#4F46E5] hover:after:w-full after:transition-all after:duration-300"
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-5">
            <Link href="/login" className="hidden sm:block text-[15px] font-bold text-[#334155] hover:text-[#4F46E5] transition-colors">
              Log in
            </Link>
            <Link href="/login" className="relative group inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#0F172A] text-white text-[15px] font-bold overflow-hidden transition-all hover:shadow-xl hover:shadow-slate-900/20 hover:-translate-y-0.5">
              <span className="absolute w-0 h-0 transition-all duration-500 ease-out bg-[#4F46E5] rounded-full group-hover:w-56 group-hover:h-56"></span>
              <span className="relative z-10">Sign Up Free</span>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-40 lg:pt-48 pb-20 lg:pb-32 px-6">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-8 items-center">
            
            {/* Left Column: Text Content */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl relative z-10"
              style={{ opacity }}
            >
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-indigo-100 shadow-sm mb-8"
              >
                <span className="flex h-2 w-2 rounded-full bg-[#10B981] animate-pulse"></span>
                <span className="text-sm font-bold text-[#4F46E5] tracking-wide">TNPSC Group 4 Batch 2026 Open</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-[3.5rem] sm:text-[4rem] lg:text-[5.5rem] font-black text-[#0F172A] leading-[1.05] mb-8 tracking-[-0.03em]"
              >
                Crack Exams with <br />
                <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#DB2777]">
                  India&apos;s Best
                  <svg className="absolute w-full h-4 -bottom-1 left-0 text-[#7C3AED]/30" viewBox="0 0 100 20" preserveAspectRatio="none">
                    <path d="M0 10 Q 50 20 100 10" fill="transparent" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                  </svg>
                </span> platform.
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="text-lg lg:text-xl text-[#475569] mb-10 leading-relaxed font-medium max-w-xl"
              >
                Join 100,000+ aspirants. Get premium study materials, live interactive classes, and AI-driven mock tests designed specifically for Tamil Nadu state exams.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="flex flex-col sm:flex-row items-center gap-5"
              >
                <Link href="/login" className="group w-full sm:w-auto inline-flex items-center justify-center px-9 py-4.5 rounded-full bg-[#4F46E5] text-white font-bold text-[17px] hover:bg-[#4338CA] hover:shadow-2xl hover:shadow-[#4F46E5]/40 hover:-translate-y-1 transition-all duration-300">
                  Get Started Now
                  <ArrowRight size={20} className="ml-2 group-hover:translate-x-1.5 transition-transform" />
                </Link>
                <Link href="#demo" className="group w-full sm:w-auto inline-flex items-center justify-center px-9 py-4.5 rounded-full bg-white border-2 border-[#E2E8F0] text-[#0F172A] font-bold text-[17px] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] transition-all duration-300 shadow-sm">
                  <Play size={18} className="mr-2 text-[#4F46E5] group-hover:scale-110 transition-transform" />
                  Watch Demo
                </Link>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 1 }}
                className="mt-14 flex items-center gap-6"
              >
                <div className="flex -space-x-3">
                  {[1,2,3,4].map((i) => (
                    <div key={i} className={`w-12 h-12 rounded-full border-2 border-white bg-slate-200 z-${5-i} shadow-sm overflow-hidden`}>
                      <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt={`User ${i}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                  <div className="w-12 h-12 rounded-full border-2 border-white bg-[#F1F5F9] flex items-center justify-center text-xs font-bold text-[#475569] shadow-sm z-0">
                    +10k
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-[#F59E0B]">
                    {[1,2,3,4,5].map((i) => <Star key={i} size={18} fill="currentColor" />)}
                  </div>
                  <div className="text-sm font-bold text-[#334155] mt-1">4.9/5 from 10,000+ reviews</div>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Column: Premium Mobile Mockup */}
            <motion.div 
              initial={{ opacity: 0, x: 50, rotate: 5 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative hidden lg:flex justify-center items-center lg:h-[700px] w-full"
            >
              {/* Outer Glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-[#4F46E5]/20 to-[#DB2777]/20 blur-3xl rounded-full pointer-events-none" />

              {/* Mobile Phone Mockup */}
              <div 
                ref={mobileMockupRef}
                className="relative z-20 w-[340px] h-[680px] bg-white rounded-[3rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] border-[8px] border-[#0F172A] p-2 flex flex-col overflow-hidden"
              >
                {/* Dynamic Island / Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-[#0F172A] rounded-b-3xl z-30 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-[#334155] mr-2"></div>
                  <div className="w-12 h-2 rounded-full bg-[#1E293B]"></div>
                </div>

                {/* Inner App Content */}
                <div className="flex-1 bg-[#F8FAFC] rounded-[2.2rem] overflow-hidden relative flex flex-col">
                  {/* App Header */}
                  <div className="bg-[#4F46E5] pt-12 pb-6 px-6 text-white rounded-b-3xl relative overflow-hidden">
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                    <div className="flex items-center justify-between mb-6 relative z-10">
                      <div>
                        <p className="text-white/80 text-xs font-medium mb-1">Good Evening,</p>
                        <h3 className="text-xl font-bold tracking-tight">Aspirant! 👋</h3>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center">
                        <img src="https://ui-avatars.com/api/?name=User&background=fff&color=4F46E5" alt="User avatar" className="w-8 h-8 rounded-full" />
                      </div>
                    </div>
                    {/* Mock Search */}
                    <div className="relative z-10">
                      <div className="w-full h-10 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 flex items-center px-4">
                        <span className="text-white/60 text-sm">Search courses...</span>
                      </div>
                    </div>
                  </div>

                  {/* App Body */}
                  <div className="p-5 flex-1 overflow-y-auto hide-scrollbar">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-[#0F172A] font-bold text-sm">Continue Learning</h4>
                      <span className="text-[#4F46E5] text-xs font-bold">View all</span>
                    </div>

                    {/* Course Card */}
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-6 relative overflow-hidden group cursor-pointer">
                      <div className="w-full h-32 bg-[#F1F5F9] rounded-xl mb-3 overflow-hidden relative">
                        <img src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Course" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                            <Play fill="#4F46E5" className="text-[#4F46E5] ml-1" size={16} />
                          </div>
                        </div>
                      </div>
                      <h5 className="font-bold text-[#0F172A] text-sm mb-1 leading-tight">Indian Polity - Part IV: Directive Principles</h5>
                      <p className="text-[#64748B] text-xs font-medium mb-3">TNPSC Group 4</p>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className="w-[65%] h-full bg-[#4F46E5] rounded-full" />
                        </div>
                        <span className="text-[10px] font-bold text-[#4F46E5]">65%</span>
                      </div>
                    </div>

                    <h4 className="text-[#0F172A] font-bold text-sm mb-4">Today&apos;s Tasks</h4>
                    <div className="space-y-3">
                      {[
                        { title: 'Attempt Daily Quiz', time: '10 mins', icon: <Sparkles size={14} className="text-amber-500" />, bg: 'bg-amber-100' },
                        { title: 'Read Current Affairs', time: '15 mins', icon: <CheckCircle size={14} className="text-emerald-500" />, bg: 'bg-emerald-100' },
                      ].map((task, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm border border-slate-100">
                          <div className={`w-8 h-8 rounded-lg ${task.bg} flex items-center justify-center`}>
                            {task.icon}
                          </div>
                          <div className="flex-1">
                            <h6 className="text-xs font-bold text-[#0F172A]">{task.title}</h6>
                            <p className="text-[10px] text-[#64748B] mt-0.5">{task.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* App Bottom Nav */}
                  <div className="h-16 bg-white border-t border-slate-100 flex items-center justify-around px-2 z-10">
                    {['home', 'search', 'play', 'user'].map((icon, i) => (
                      <div key={icon} className={`w-10 h-10 rounded-full flex items-center justify-center ${i === 0 ? 'bg-[#EEF2FF] text-[#4F46E5]' : 'text-slate-400'}`}>
                        <div className="w-5 h-5 bg-current rounded-sm opacity-80" style={{ maskImage: i===0 ? 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\'%3E%3C/path%3E%3Cpolyline points=\'9 22 9 12 15 12 15 22\'%3E%3C/polyline%3E%3C/svg%3E")' : i===1 ? 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Ccircle cx=\'11\' cy=\'11\' r=\'8\'%3E%3C/circle%3E%3Cline x1=\'21\' y1=\'21\' x2=\'16.65\' y2=\'16.65\'%3E%3C/line%3E%3C/svg%3E")' : i===2 ? 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Ccircle cx=\'12\' cy=\'12\' r=\'10\'%3E%3C/circle%3E%3Cpolygon points=\'10 8 16 12 10 16 10 8\'%3E%3C/polygon%3E%3C/svg%3E")' : 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2\'%3E%3C/path%3E%3Ccircle cx=\'12\' cy=\'7\' r=\'4\'%3E%3C/circle%3E%3C/svg%3E")', maskSize: 'contain', maskRepeat: 'no-repeat', maskPosition: 'center', WebkitMaskImage: i===0 ? 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\'%3E%3C/path%3E%3Cpolyline points=\'9 22 9 12 15 12 15 22\'%3E%3C/polyline%3E%3C/svg%3E")' : i===1 ? 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Ccircle cx=\'11\' cy=\'11\' r=\'8\'%3E%3C/circle%3E%3Cline x1=\'21\' y1=\'21\' x2=\'16.65\' y2=\'16.65\'%3E%3C/line%3E%3C/svg%3E")' : i===2 ? 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Ccircle cx=\'12\' cy=\'12\' r=\'10\'%3E%3C/circle%3E%3Cpolygon points=\'10 8 16 12 10 16 10 8\'%3E%3C/polygon%3E%3C/svg%3E")' : 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2\'%3E%3C/path%3E%3Ccircle cx=\'12\' cy=\'7\' r=\'4\'%3E%3C/circle%3E%3C/svg%3E")', WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center' }}></div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Floating Decorative Elements around phone */}
              <motion.div 
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-20 -right-8 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 z-30 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Test Score</p>
                  <p className="text-lg font-black text-[#0F172A]">98/100</p>
                </div>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 15, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-32 -left-12 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 z-30"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Star fill="#F59E0B" className="text-[#F59E0B]" size={16} />
                  <Star fill="#F59E0B" className="text-[#F59E0B]" size={16} />
                  <Star fill="#F59E0B" className="text-[#F59E0B]" size={16} />
                  <Star fill="#F59E0B" className="text-[#F59E0B]" size={16} />
                  <Star fill="#F59E0B" className="text-[#F59E0B]" size={16} />
                </div>
                <p className="text-sm font-bold text-[#0F172A]">&quot;Best platform for TNPSC!&quot;</p>
              </motion.div>

            </motion.div>
            
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-[#0F172A] py-16 mt-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="max-w-[1400px] mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/10">
            {[
              { label: 'Active Learners', value: '100k+' },
              { label: 'Video Lectures', value: '5,000+' },
              { label: 'Mock Tests', value: '10k+' },
              { label: 'Success Rate', value: '92%' },
            ].map((stat, i) => (
              <div key={i} className={`text-center ${i === 0 ? '' : 'pl-8'}`}>
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="text-4xl lg:text-5xl font-black text-white mb-2"
                >
                  {stat.value}
                </motion.div>
                <div className="text-sm lg:text-base font-semibold text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Global styles to hide scrollbar for the mock mobile */}
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}
