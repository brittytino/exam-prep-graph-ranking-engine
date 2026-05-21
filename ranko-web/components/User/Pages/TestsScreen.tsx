'use client';

import React, { useState } from 'react';
import {
  FileText, BookOpen, Clock, Target,
  ChevronRight, Bookmark, MoreVertical,
  ChevronDown, Filter, RotateCcw, ArrowRight,
  TrendingUp, Award, Timer, CheckCircle
} from 'lucide-react';

const testStats = [
  { label: 'Full Length Tests', count: 24, icon: <FileText size={20} />, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Topic Tests', count: 156, icon: <BookOpen size={20} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'PYQ Tests', count: 320, icon: <RotateCcw size={20} />, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'Mock Tests', count: 12, icon: <Target size={20} />, color: 'text-orange-600', bg: 'bg-orange-50' },
];

const testList = [
  {
    title: 'TNPSC Group 4 – Full Length Test 01',
    type: 'Full Length Test',
    questions: '100 Questions',
    duration: '120 Min',
    marks: '200 Marks',
    difficulty: 'Medium',
    difficultyColor: 'text-blue-600 bg-blue-50',
    attempts: 'Attempted by 12.5K Students',
    icon: <FileText size={24} className="text-blue-600" />,
    iconBg: 'bg-blue-50'
  },
  {
    title: 'TNUSRB SI – Full Length Test 02',
    type: 'Full Length Test',
    questions: '200 Questions',
    duration: '180 Min',
    marks: '400 Marks',
    difficulty: 'Hard',
    difficultyColor: 'text-red-600 bg-red-50',
    attempts: 'Attempted by 8.7K Students',
    icon: <FileText size={24} className="text-emerald-600" />,
    iconBg: 'bg-emerald-50'
  },
  {
    title: 'TNPSC Group 2 – General Studies Test',
    type: 'Topic Test',
    questions: '150 Questions',
    duration: '90 Min',
    marks: '150 Marks',
    difficulty: 'Medium',
    difficultyColor: 'text-blue-600 bg-blue-50',
    attempts: 'Attempted by 6.3K Students',
    icon: <BookOpen size={24} className="text-purple-600" />,
    iconBg: 'bg-purple-50'
  },
  {
    title: 'TNPSC Group 4 – Mental Ability Test',
    type: 'Topic Test',
    questions: '100 Questions',
    duration: '90 Min',
    marks: '100 Marks',
    difficulty: 'Easy',
    difficultyColor: 'text-emerald-600 bg-emerald-50',
    attempts: 'Attempted by 9.1K Students',
    icon: <Target size={24} className="text-orange-600" />,
    iconBg: 'bg-orange-50'
  },
  {
    title: 'TNPSC Group 1 – PYQ Test (2023)',
    type: 'PYQ Test',
    questions: '200 Questions',
    duration: '180 Min',
    marks: '400 Marks',
    difficulty: 'Hard',
    difficultyColor: 'text-red-600 bg-red-50',
    icon: <RotateCcw size={24} className="text-red-500" />,
    iconBg: 'bg-red-50'
  },
  {
    title: 'TNUSRB SI – Mock Test 01',
    type: 'Mock Test',
    questions: '200 Questions',
    duration: '180 Min',
    marks: '400 Marks',
    difficulty: 'Medium',
    difficultyColor: 'text-blue-600 bg-blue-50',
    icon: <Target size={24} className="text-cyan-500" />,
    iconBg: 'bg-cyan-50'
  },
];

export function TestsScreen() {
  const [activeTab, setActiveTab] = useState(0);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  return (
    <div className="flex flex-col lg:flex-row gap-6">

      {/* Main Content */}
      <div className="flex-1 space-y-6">

        {/* Test Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {testStats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all cursor-pointer">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-[#64748B] text-[11px] font-bold uppercase tracking-wider mb-0.5">{stat.label}</p>
                  <h4 className="text-xl font-bold text-[#0F172A]">{stat.count}</h4>
                  <p className="text-[10px] text-gray-400 font-medium">Tests Available</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-500" />
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-between items-center border-b border-gray-100">
          <div className="flex gap-8">
            {['All Tests', 'Full Length Tests', 'Topic Tests', 'PYQ Tests', 'Mock Tests', 'Saved Tests'].map((tab, i) => (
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

        {/* Tests List */}
        <div className="space-y-4">
          {testList.map((test, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-6 group hover:shadow-md transition-shadow cursor-pointer">
              <div className={`w-14 h-14 rounded-2xl ${test.iconBg} flex items-center justify-center shrink-0`}>
                {test.icon}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-[#0F172A] text-lg leading-tight group-hover:text-blue-600 transition-colors">{test.title}</h4>
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold ${test.difficultyColor}`}>{test.difficulty}</span>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{test.type}</span>
                  <div className="w-1 h-1 rounded-full bg-gray-200"></div>
                  <span>{test.questions}</span>
                  <div className="w-1 h-1 rounded-full bg-gray-200"></div>
                  <span>{test.duration}</span>
                  <div className="w-1 h-1 rounded-full bg-gray-200"></div>
                  <span>{test.marks}</span>
                </div>
                <p className="text-[11px] text-gray-400 font-bold uppercase">{test.attempts}</p>
              </div>
              <div className="flex flex-col items-end gap-3">
                <div className="flex gap-2">
                  <button className="p-1.5 text-gray-300 hover:text-blue-600"><Bookmark size={18} /></button>
                  <div className="relative">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === i ? null : i); }}
                      className="p-1.5 text-gray-300 hover:text-gray-600 focus:outline-none"
                    >
                      <MoreVertical size={18} />
                    </button>
                    {openMenuId === i && (
                      <div className="absolute right-0 top-8 mt-1 w-32 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                        <button onClick={(e) => { e.stopPropagation(); alert('Viewed details'); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">View Details</button>
                        <button onClick={(e) => { e.stopPropagation(); alert('Shared'); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Share</button>
                      </div>
                    )}
                  </div>
                </div>
                <button className="bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-blue-700 transition-all">
                  Start Test
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sidebar Content */}
      <div className="w-full lg:w-[460px] space-y-6">

        {/* Filters Sidebar */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-[#0F172A] text-[17px]">Filters</h3>
            <button className="text-blue-600 text-xs font-bold hover:underline">Clear All</button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Exam</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none">
                  <option>All Exams</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Test Type</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none">
                  <option>All Types</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Difficulty</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none">
                  <option>All Difficulties</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Duration</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none">
                  <option>All Durations</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-3">
              <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">
                <Filter size={18} /> Apply Filters
              </button>
              <button className="w-full py-4 bg-white border border-gray-100 text-[#64748B] rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
                <RotateCcw size={18} /> Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* Quick Start */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100 relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="font-bold text-[#0F172A] text-lg mb-1">Quick Start</h3>
            <p className="text-[#0F172A] font-bold text-sm mb-1 leading-relaxed">Take a test and boost your rank</p>
            <p className="text-gray-500 text-[11px] font-medium mb-6">Challenge yourself today!</p>
            <button className="w-full bg-blue-600 py-3 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 hover:bg-blue-700 transition-all">
              Start Daily Mini Test <ArrowRight size={14} />
            </button>
          </div>
          <img src="/assets/target.png" className="absolute right-[-20px] bottom-[-20px] w-40 h-40 object-contain opacity-40 pointer-events-none" alt="" />
        </div>

        {/* Test Activity */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-[#0F172A] text-[17px]">Your Test Activity</h3>
            <button className="text-blue-600 text-xs font-bold hover:underline">View All</button>
          </div>

          <div className="space-y-5">
            {[
              { label: 'Tests Attempted', value: '24', icon: <FileText size={16} />, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Average Score', value: '72%', icon: <TrendingUp size={16} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { label: 'Best Score', value: '98%', icon: <Award size={16} />, color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'Total Study Time', value: '18h 42m', icon: <Timer size={16} />, color: 'text-orange-600', bg: 'bg-orange-50' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg ${item.bg} ${item.color} flex items-center justify-center`}>
                    {item.icon}
                  </div>
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">{item.label}</span>
                </div>
                <span className={`text-sm font-bold ${item.color.replace('text-', 'text-opacity-100 text-')}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
