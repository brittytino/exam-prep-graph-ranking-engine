'use client';

import React, { useState, useEffect } from 'react';
import {
  Search, Bell, ChevronDown, Filter, LayoutGrid,
  FileText, Play, Book, Bookmark, Download, Users,
  ChevronRight, ArrowRight, Star, Check, Award, Shield,
  GraduationCap, BookOpen, Landmark, MoreHorizontal
} from 'lucide-react';

const materialCategories = [
  { name: 'All', icon: <LayoutGrid size={24} />, color: 'text-blue-600', bg: 'bg-blue-50' },
  { name: 'TNPSC', icon: <Award size={24} />, color: 'text-[#B45309]', bg: 'bg-[#FFFBEB]' },
  { name: 'TNUSRB', icon: <Shield size={24} />, color: 'text-[#1E3A8A]', bg: 'bg-[#EFF6FF]' },
  { name: 'TRB', icon: <GraduationCap size={24} />, color: 'text-[#B91C1C]', bg: 'bg-[#FEF2F2]' },
  { name: 'TET', icon: <BookOpen size={24} />, color: 'text-[#047857]', bg: 'bg-[#ECFDF5]' },
  { name: 'SSC', icon: <Users size={24} />, color: 'text-[#6D28D9]', bg: 'bg-[#F5F3FF]' },
  { name: 'Banking', icon: <Landmark size={24} />, color: 'text-[#0369A1]', bg: 'bg-[#F0F9FF]' },
  { name: 'More', icon: <MoreHorizontal size={24} />, color: 'text-gray-400', bg: 'bg-gray-50' },
];

const materials = [
  {
    title: 'Indian Polity – Complete Study Notes',
    subject: 'General Studies',
    exam: 'TNPSC Group 4',
    type: 'PDF',
    pages: '120 Pages',
    updated: 'Updated 2 days ago',
    downloads: '1.2K Downloads',
    tag: 'Free',
    tagColor: 'text-emerald-600 bg-emerald-50',
    icon: <FileText size={24} className="text-red-500" />,
    iconBg: 'bg-red-50'
  },
  {
    title: 'Geography of India – Video Course',
    subject: 'General Studies',
    exam: 'TNPSC Group 2',
    type: 'Video',
    pages: '8 Videos',
    updated: '4h 32m',
    downloads: '845 Enrolled',
    tag: 'Premium',
    tagColor: 'text-amber-600 bg-amber-50',
    icon: <Play size={24} className="text-purple-500" />,
    iconBg: 'bg-purple-50'
  },
  {
    title: 'Aptitude – Quantitative Ability PDF',
    subject: 'Aptitude',
    exam: 'All Exams',
    type: 'PDF',
    pages: '85 Pages',
    updated: 'Updated 5 days ago',
    downloads: '2.3K Downloads',
    tag: '₹49',
    tagColor: 'text-blue-600 bg-blue-50',
    icon: <FileText size={24} className="text-red-500" />,
    iconBg: 'bg-red-50'
  },
  {
    title: 'Indian Economy – Quick Revision Notes',
    subject: 'General Studies',
    exam: 'TNPSC Group 1',
    type: 'PDF',
    pages: '60 Pages',
    updated: 'Updated 1 week ago',
    downloads: '980 Downloads',
    tag: 'Free',
    tagColor: 'text-emerald-600 bg-emerald-50',
    icon: <FileText size={24} className="text-emerald-500" />,
    iconBg: 'bg-emerald-50'
  },
  {
    title: 'Environment & Ecology – Full Course',
    subject: 'General Studies',
    exam: 'TNPSC Group 2',
    type: 'Video',
    pages: '12 Videos',
    updated: '6h 15m',
    downloads: '1.1K Enrolled',
    tag: 'Premium',
    tagColor: 'text-amber-600 bg-amber-50',
    icon: <Play size={24} className="text-orange-500" />,
    iconBg: 'bg-orange-50'
  },
];

const bannerSlides = [
  {
    title: "Complete Syllabus Coverage",
    subtitle: "TNPSC, TNUSRB, TRB & More",
    features: ["Expert Curated", "Exam Focused", "Updated Regularly"],
    image: "/assets/materials.png",
    gradient: "from-blue-600 to-indigo-700"
  },
  {
    title: "Expert Study Materials",
    subtitle: "High Quality PDFs & Video Lectures",
    features: ["Detailed Notes", "Mock Tests", "Video Explanations"],
    image: "/assets/materials.png",
    gradient: "from-purple-600 to-indigo-700"
  },
  {
    title: "Real-time Exam Updates",
    subtitle: "Notifications & Current Affairs",
    features: ["Daily News", "Official Alerts", "Exam Analysis"],
    image: "/assets/materials.png",
    gradient: "from-indigo-600 to-blue-700"
  },
  {
    title: "Targeted Question Banks",
    subtitle: "50,000+ Topic-wise Questions",
    features: ["PYQ Analysis", "Solution Keys", "Smart Practice"],
    image: "/assets/materials.png",
    gradient: "from-blue-700 to-cyan-700"
  }
];

export function MaterialsScreen() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState(0);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const slide = bannerSlides[currentSlide];
  return (
    <div className="flex flex-col lg:flex-row gap-6 ">

      {/* Main Content */}
      <div className="flex-1 space-y-6">

        {/* Banner */}
        <div className={`bg-gradient-to-r ${slide.gradient} rounded-2xl p-8 text-white relative overflow-hidden h-[200px] flex items-center transition-all duration-1000 ease-in-out`}>
          <div className="relative z-10 max-w-lg animate-in fade-in slide-in-from-left-4 duration-700">
            <h2 className="text-3xl font-black mb-2 leading-tight">{slide.title}</h2>
            <p className="text-blue-100 font-bold mb-6 text-sm uppercase tracking-wide opacity-90">{slide.subtitle}</p>

            <div className="flex flex-wrap gap-4">
              {slide.features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-2 py-1.5 rounded-full border border-white/10">
                  <div className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center">
                    <Check size={10} strokeWidth={4} className="text-white" />
                  </div>
                  <span className="text-[11px] font-black uppercase tracking-tight">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <img
            src={slide.image}
            key={slide.title}
            className="absolute right-0 bottom-0 h-[100%] object-contain pointer-events-none animate-in fade-in slide-in-from-right-8 duration-1000"
            alt=""
          />

          {/* Pagination dots */}
          <div className="absolute bottom-6  left-8 flex gap-2.5">
            {bannerSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/30 hover:bg-white/50'}`}
              />
            ))}
          </div>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {materialCategories.map((cat, i) => {
            const isActive = activeCategory === i;
            return (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(i)}
              className={`flex flex-col items-center justify-center gap-2 aspect-square rounded-[20px] border transition-all duration-300 group
                ${isActive
                  ? `${cat.bg} border-blue-200 shadow-sm ring-2 ring-blue-500/10`
                  : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'}`}
            >
              <div className={`p-2 rounded-xl transition-transform group-hover:scale-110 ${isActive ? 'bg-white shadow-sm' : ''} ${cat.color}`}>
                {cat.icon}
              </div>
              <span className={`text-[10px] font-black uppercase tracking-tight ${isActive ? 'text-blue-600' : 'text-gray-400'}`}>
                {cat.name}
              </span>
            </button>
          )})}
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-between items-center border-b border-gray-100">
          <div className="flex gap-8">
            {['All Materials', 'PDF Notes', 'Video Lectures', 'E-Books', 'Practice Sets'].map((tab, i) => (
              <button
                key={tab}
                onClick={() => setActiveTab(i)}
                className={`pb-4 text-sm font-bold transition-all relative ${activeTab === i ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {tab}
                {activeTab === i && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"></div>}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-gray-400 font-bold">Sort by:</span>
            <button className="flex items-center gap-2 text-xs font-bold text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
              Latest <ChevronDown size={14} />
            </button>
          </div>
        </div>

        {/* Materials List */}
        <div className="space-y-4">
          {materials.map((item, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-2xl p-5 flex gap-6 hover:shadow-md transition-shadow group cursor-pointer">
              <div className={`w-16 h-16 rounded-2xl ${item.iconBg} flex items-center justify-center shrink-0`}>
                <img
                  src={item.type === 'PDF' ? '/assets/pdf.png' : '/assets/video.png'}
                  className="w-10 h-10 object-contain"
                  alt={item.type}
                />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-[#0F172A] text-lg leading-tight group-hover:text-blue-600 transition-colors">{item.title}</h4>
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold ${item.tagColor}`}>{item.tag}</span>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                  <span className="flex items-center gap-1.5 text-gray-500">{item.subject}</span>
                  <div className="w-1 h-1 rounded-full bg-gray-200"></div>
                  <span>{item.exam}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs font-bold">
                      <span className="text-gray-400">{item.pages}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs font-bold uppercase">
                      <span className="text-gray-400">{item.updated}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs font-bold">
                      <Download size={14} className="text-gray-300" />
                      {item.downloads}
                    </div>
                    <button className="p-1 text-gray-300 hover:text-blue-600">
                      <Bookmark size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters Sidebar */}
      <div className="w-full lg:w-[460px] space-y-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-[#0F172A] text-[17px]">Filters</h3>
            <button className="text-blue-600 text-xs font-bold hover:underline">Clear All</button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Exam</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none focus:border-blue-500 transition-all">
                  <option>All Exams</option>
                  <option>TNPSC Group 4</option>
                  <option>TNUSRB SI</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Subject</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none focus:border-blue-500 transition-all">
                  <option>All Subjects</option>
                  <option>Indian Polity</option>
                  <option>Geography</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Type</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none focus:border-blue-500 transition-all">
                  <option>All Types</option>
                  <option>PDF Notes</option>
                  <option>Video Lectures</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Price</label>
              <div className="grid grid-cols-2 gap-2">
                {['All', 'Free', 'Premium', 'Paid'].map((p, i) => (
                  <button key={p} className={`py-2.5 rounded-xl border text-[11px] font-bold uppercase tracking-wider transition-all ${i === 0 ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Language</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none focus:border-blue-500 transition-all">
                  <option>All Languages</option>
                  <option>English</option>
                  <option>Tamil</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-[0.98]">
              Apply Filters
            </button>
          </div>
        </div>

        {/* Upload & Earn */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100 relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="font-bold text-[#0F172A] text-lg mb-1">Upload & Earn</h3>
            <p className="text-gray-500 text-xs font-medium mb-6 leading-relaxed">Share your knowledge and earn with every sale.</p>
            <button className="bg-white px-4 py-2.5 rounded-xl text-blue-600 text-xs font-bold shadow-sm flex items-center gap-2 hover:shadow-md transition-all">
              Upload Material <ArrowRight size={14} />
            </button>
          </div>
          <img src="/assets/award.png" className="absolute right-[-10px] bottom-[-10px] w-32 h-32 object-contain opacity-20 pointer-events-none" alt="" />
        </div>

        {/* Top Downloaded */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-[#0F172A] text-[17px]">Top Downloaded</h3>
            <button className="text-blue-600 text-xs font-bold hover:underline">View All</button>
          </div>

          <div className="space-y-5">
            {[
              { title: 'TNPSC Previous Year Questions', downloads: '12K Downloads', icon: <FileText size={16} /> },
              { title: 'General Studies Notes Bundle', downloads: '8.7K Downloads', icon: <FileText size={16} /> },
              { title: 'Indian Polity – Important Points', downloads: '6.2K Downloads', icon: <FileText size={16} /> },
            ].map((item, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-[#0F172A] text-xs truncate">{item.title}</h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold uppercase mt-0.5">
                    <Download size={10} />
                    {item.downloads}
                  </div>
                </div>
                <button className="text-gray-300 hover:text-blue-600">
                  <Bookmark size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
