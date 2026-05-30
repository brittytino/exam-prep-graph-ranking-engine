'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Check, Play, Download, Bookmark, Flame, 
  Target, BookOpen, BarChart3, Users, Award, Star, Menu, X,
  Clock, Shield, Zap, Globe, Smartphone, Monitor
} from 'lucide-react';

// Animation Variants
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

// --- Components ---

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Exams', href: '#exams' },
    { name: 'Courses', href: '#courses' },
    { name: 'Test Series', href: '#tests' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'About Us', href: '#about' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
      isScrolled ? 'bg-white/80 backdrop-blur-lg shadow-sm py-3' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <img src="/assets/Ranko-logo.png" alt="Ranko" className="h-9 w-auto" />
          <span className="text-xl font-black text-slate-900 tracking-tight">Ranko</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="hidden lg:flex items-center gap-4">
          <Link href="/login" className="text-sm font-bold text-slate-900 px-6 py-2.5 hover:bg-slate-50 rounded-xl transition-colors">
            Login
          </Link>
          <Link href="/signup" className="text-sm font-bold bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95">
            Get Started
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="lg:hidden p-2 text-slate-900"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-slate-100 overflow-hidden"
          >
            <div className="px-6 py-8 flex flex-col gap-6">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className="text-base font-bold text-slate-900"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <div className="flex flex-col gap-4 pt-4 border-t border-slate-100">
                <Link href="/login" className="text-center font-bold text-slate-900 py-3 bg-slate-50 rounded-xl">Login</Link>
                <Link href="/signup" className="text-center font-bold text-white py-3 bg-blue-600 rounded-xl">Get Started</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[800px] h-[800px] bg-blue-100/50 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-[600px] h-[600px] bg-indigo-100/30 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <motion.div 
            initial="initial"
            animate="animate"
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-xs font-bold mb-6">
              <Star size={14} fill="currentColor" />
              <span>India&apos;s Trusted Exam Preparation Platform</span>
            </motion.div>

            <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[1.1] mb-6">
              Prepare Smart. <br />
              <span className="text-blue-600">Rank Higher.</span>
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-lg text-slate-600 font-medium mb-10 max-w-lg leading-relaxed">
              Ranko helps aspirants crack TNPSC and other competitive exams with smart tests, expert content and AI-powered insights.
            </motion.p>

            {/* Feature Tags */}
            <motion.div variants={fadeInUp} className="flex flex-wrap gap-3 mb-10">
              {[
                { name: 'Smart Tests', icon: <Zap size={14} /> },
                { name: 'Expert Content', icon: <BookOpen size={14} /> },
                { name: 'AI Analytics', icon: <Target size={14} /> },
                { name: 'Performance Tracking', icon: <BarChart3 size={14} /> }
              ].map((tag) => (
                <div key={tag.name} className="flex items-center gap-2 bg-slate-50 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold border border-slate-100">
                  {tag.icon}
                  {tag.name}
                </div>
              ))}
            </motion.div>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center gap-4">
              <Link href="/signup" className="w-full sm:w-auto text-center px-8 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2 group">
                Get Started for Free
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="#courses" className="w-full sm:w-auto text-center px-8 py-4 bg-white text-slate-900 font-bold rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all shadow-sm">
                Explore Courses
              </Link>
            </motion.div>

            {/* Users Social Proof */}
            <motion.div variants={fadeInUp} className="mt-12 flex items-center gap-4">
              <div className="flex -space-x-3">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-slate-200 overflow-hidden shadow-sm">
                    <img src={`https://i.pravatar.cc/150?u=${i + 10}`} alt="User" />
                  </div>
                ))}
              </div>
              <div>
                <p className="text-sm font-black text-slate-900">50,000+ Aspirants</p>
                <p className="text-xs font-bold text-slate-500">trust Ranko for their preparation</p>
              </div>
            </motion.div>
          </motion.div>

          {/* Visuals */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 w-full animate-float">
               <img 
                src="/assets/homeui.png" 
                alt="Ranko Platform Mockup" 
                className="w-full h-auto drop-shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)]"
               />
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-blue-600 rounded-3xl rotate-12 -z-0 opacity-20" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-400 rounded-full -z-0 opacity-10" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Features = () => {
  const features = [
    {
      title: 'Smart Test Series',
      description: 'Chapter-wise, full-length & previous year tests with real exam pattern.',
      icon: <Target className="text-blue-600" />,
      color: 'bg-blue-50'
    },
    {
      title: 'Expert Study Materials',
      description: 'Curated notes, PDFs & MCQs by subject matter experts.',
      icon: <BookOpen className="text-emerald-600" />,
      color: 'bg-emerald-50'
    },
    {
      title: 'AI-Powered Analytics',
      description: 'Detailed performance insights & AI-driven recommendations.',
      icon: <Zap className="text-purple-600" />,
      color: 'bg-purple-50'
    },
    {
      title: 'Current Affairs',
      description: 'Daily updates, monthly compilations & important news.',
      icon: <Flame className="text-orange-600" />,
      color: 'bg-orange-50'
    },
    {
      title: 'Performance Tracking',
      description: 'Track progress, improve weak areas & stay consistent.',
      icon: <BarChart3 className="text-blue-600" />,
      color: 'bg-blue-50'
    }
  ];

  return (
    <section id="features" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-1 rounded-full text-xs font-bold mb-4">
            <Zap size={14} fill="currentColor" />
            <span>Everything You Need</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">All-in-One Preparation Platform</h2>
          <p className="text-slate-500 font-medium leading-relaxed">
            From smart tests to expert content, Ranko has everything you need to crack competitive exams with confidence.
          </p>
        </div>

        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6">
          {features.map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="p-8 rounded-[32px] border border-slate-100 bg-white hover:shadow-xl hover:shadow-slate-100 transition-all group"
            >
              <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                {React.cloneElement(feature.icon as React.ReactElement<any>, { size: 28 })}
              </div>
              <h3 className="font-bold text-slate-900 mb-3 leading-tight">{feature.title}</h3>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const MobileShowcase = () => {
  const [stats, setStats] = useState({
    users: '50,000+',
    attempts: '1,20,000+',
    successRate: '92%',
    avgRating: '4.8'
  });

  useEffect(() => {
    fetch('/api/public/stats')
      .then(res => res.json())
      .then(data => {
        if (data && data.users) {
          setStats({
            users: `${data.users.toLocaleString()}+`,
            attempts: `${data.attempts.toLocaleString()}+`,
            successRate: `${data.successRate}%`,
            avgRating: `${data.avgRating}`
          });
        }
      })
      .catch(console.error);
  }, []);

  return (
    <section className="py-24 bg-slate-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div className="order-2 lg:order-1">
             <motion.div
               initial={{ opacity: 0, x: -50 }}
               whileInView={{ opacity: 1, x: 0 }}
               transition={{ duration: 0.8 }}
               viewport={{ once: true }}
               className="relative"
             >
                <img 
                  src="/assets/homeui.png" 
                  alt="Ranko Mobile App" 
                  className="w-full h-auto drop-shadow-2xl"
                />
             </motion.div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-1 rounded-full text-xs font-bold mb-4">
              <Smartphone size={14} />
              <span>Learn. Practice. Improve.</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-6 tracking-tight leading-tight">
              Your Preparation, <br />
              Now Smarter with Ranko
            </h2>
            <p className="text-lg text-slate-500 font-medium mb-10 leading-relaxed">
              Experience a smarter way to prepare with our powerful app. Practice on the go, analyze your performance and achieve your goals.
            </p>

            <div className="flex flex-wrap gap-4">
              <button className="bg-black text-white px-8 py-3.5 rounded-2xl flex items-center gap-3 hover:scale-105 transition-transform active:scale-95 shadow-lg shadow-black/20">
                <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Play Store" className="h-6" />
                <div className="text-left">
                  <p className="text-[10px] font-bold opacity-60 leading-none">GET IT ON</p>
                  <p className="text-lg font-black leading-none mt-1">Google Play</p>
                </div>
              </button>
              <button className="bg-black text-white px-8 py-3.5 rounded-2xl flex items-center gap-3 hover:scale-105 transition-transform active:scale-95 shadow-lg shadow-black/20">
                <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="App Store" className="h-6" />
                <div className="text-left">
                  <p className="text-[10px] font-bold opacity-60 leading-none">Download on the</p>
                  <p className="text-lg font-black leading-none mt-1">App Store</p>
                </div>
              </button>
            </div>

            {/* Stats Bar */}
            <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-8 bg-slate-900 rounded-[32px] p-8 text-white">
              {[
                { label: 'Happy Aspirants', value: stats.users, icon: <Users className="text-blue-400" /> },
                { label: 'Tests Attempted', value: stats.attempts, icon: <Zap className="text-amber-400" /> },
                { label: 'Success Rate', value: stats.successRate, icon: <Award className="text-emerald-400" /> },
                { label: 'Average Rating', value: stats.avgRating, icon: <Star className="text-orange-400" fill="currentColor" /> }
              ].map((stat, i) => (
                <div key={i} className="text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                    {stat.icon}
                  </div>
                  <h4 className="text-xl font-black tracking-tight">{stat.value}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  const testimonials = [
    {
      name: 'Karthik R.',
      role: 'TNPSC Group 2 Aspirant',
      content: "Ranko's test series and analytics helped me identify my weak areas and improve consistently. Highly recommended!",
      avatar: 'https://i.pravatar.cc/150?u=karthik'
    },
    {
      name: 'Priya S.',
      role: 'TNPSC Group 4 Aspirant',
      content: "The study materials are excellent and well-structured. Current affairs updates are a big help!",
      avatar: 'https://i.pravatar.cc/150?u=priya'
    },
    {
      name: 'Vignesh M.',
      role: 'TNPSC Group 1 Aspirant',
      content: "Best platform for TNPSC preparation! The AI insights and performance tracking are game-changers.",
      avatar: 'https://i.pravatar.cc/150?u=vignesh'
    }
  ];

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-1 rounded-full text-xs font-bold mb-4">
          <Star size={14} fill="currentColor" />
          <span>Trusted by Aspirants</span>
        </div>
        <h2 className="text-4xl font-black text-slate-900 mb-16 tracking-tight">What Our Users Say</h2>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -10 }}
              className="p-10 rounded-[40px] bg-slate-50 border border-slate-100 text-left relative"
            >
              <div className="flex gap-1 mb-6 text-orange-400">
                {[1,2,3,4,5].map(j => <Star key={j} size={16} fill="currentColor" />)}
              </div>
              <p className="text-slate-600 font-bold leading-relaxed mb-8">
                &quot;{t.content}&quot;
              </p>
              <div className="flex items-center gap-4 pt-8 border-t border-slate-200">
                <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" />
                <div>
                  <h4 className="font-black text-slate-900 text-sm">{t.name}</h4>
                  <p className="text-slate-500 text-xs font-bold">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CTA = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-slate-900 rounded-[48px] p-12 lg:p-20 text-center relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[80px] -z-0" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-[60px] -z-0" />
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-8 shadow-xl shadow-blue-500/20">
              <Award size={32} />
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-6 tracking-tight">Ready to Achieve Your Dream?</h2>
            <p className="text-lg text-slate-400 font-medium mb-10 max-w-xl mx-auto">
              Join thousands of aspirants who are already preparing smarter with Ranko. Your success starts here!
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup" className="w-full sm:w-auto px-10 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-500/30 transition-all active:scale-95 flex items-center justify-center gap-2 group">
                Get Started for Free
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <p className="text-slate-500 text-sm font-bold">No credit card required</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="pt-24 pb-12 bg-slate-50 border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-12 mb-20">
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <img src="/assets/Ranko-logo.png" alt="Ranko" className="h-10 w-auto" />
              <span className="text-2xl font-black text-slate-900 tracking-tight">Ranko</span>
            </Link>
            <p className="text-slate-500 font-medium leading-relaxed mb-8 max-w-xs">
              India&apos;s most trusted platform for TNPSC and other competitive exam preparation.
            </p>
            <div className="flex gap-4">
              {/* Social icons */}
              {['youtube', 'telegram', 'instagram', 'twitter'].map(s => (
                <div key={s} className="w-10 h-10 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-100 transition-all cursor-pointer shadow-sm">
                  <Globe size={18} />
                </div>
              ))}
            </div>
          </div>

          {[
            {
              title: 'Platform',
              links: ['Test Series', 'Study Materials', 'Current Affairs', 'Analytics', 'Leaderboard']
            },
            {
              title: 'Exams',
              links: ['TNPSC Group 1', 'TNPSC Group 2', 'TNPSC Group 4', 'TNPSC VAO', 'All Exams']
            },
            {
              title: 'Company',
              links: ['About Us', 'Careers', 'Blog', 'Contact Us', 'Press Kit']
            },
            {
              title: 'Support',
              links: ['Help & Support', 'FAQs', 'Privacy Policy', 'Terms of Use']
            }
          ].map((col, i) => (
            <div key={i}>
              <h4 className="font-black text-slate-900 mb-6 text-sm uppercase tracking-widest">{col.title}</h4>
              <ul className="space-y-4">
                {col.links.map(l => (
                  <li key={l}>
                    <Link href="#" className="text-slate-500 text-sm font-semibold hover:text-blue-600 transition-colors">{l}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
            © 2026 Ranko. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
             <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Made with</span>
             <Flame size={14} className="text-orange-500" />
             <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">for Aspirants</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// --- Main Page ---

export default function LandingPage() {
  return (
    <div className="bg-white selection:bg-blue-100 selection:text-blue-900">
      <Navbar />
      <Hero />
      
      {/* Featured In */}
      <section className="py-12 bg-white border-y border-slate-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
           <p className="text-center text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-10">Featured In</p>
           <div className="flex flex-wrap items-center justify-center gap-12 lg:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
              <span className="text-xl font-black text-slate-900">THE HINDU</span>
              <span className="text-xl font-black text-slate-900">INDIAN EXPRESS</span>
              <span className="text-xl font-black text-slate-900">DECCAN CHRONICLE</span>
              <span className="text-xl font-black text-slate-900">THE TIMES OF INDIA</span>
              <span className="text-xl font-black text-slate-900">DINAMALAR</span>
           </div>
        </div>
      </section>

      <Features />
      <MobileShowcase />
      <Testimonials />
      <CTA />
      <Footer />

      <style jsx global>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
          100% { transform: translateY(0px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
