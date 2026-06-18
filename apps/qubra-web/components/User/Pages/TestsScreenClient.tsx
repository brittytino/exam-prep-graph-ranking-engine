'use client';

import React, { useState } from 'react';
import {
  FileText, BookOpen, Clock, Target,
  ChevronRight, Bookmark, MoreVertical,
  ChevronDown, Filter, RotateCcw, ArrowRight,
  TrendingUp, Award, Timer, CheckCircle,
  Loader2
} from 'lucide-react';
import { useTests } from '@/features/test-engine/useTests';
import { useRouter } from 'next/navigation';
import { MockCatalog } from '@/components/tests/MockCatalog';

export function TestsScreenClient() {
  const [activeTab, setActiveTab] = useState(0);
  const [mainTab, setMainTab] = useState<'MY_TESTS' | 'CATALOG'>('MY_TESTS');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const { availableTestsQuery, generateTestMutation } = useTests();
  const router = useRouter();
  const { data, isLoading, isError } = availableTestsQuery;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 font-bold">Failed to load tests.</p>
      </div>
    );
  }

  const { testStats, testList, userActivity } = data;

  const handleStartTest = (test: any) => {
    generateTestMutation.mutate({
      mode: test.mode,
      examId: test.examId,
      language: "en",
      count: test.mode === "mock" ? 100 : 25,
    });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Main Content */}
      <div className="flex-1 space-y-6">

        {/* Main Tabs (My Tests vs Catalog) */}
        <div className="flex gap-4 border-b border-gray-100">
          <button
            onClick={() => setMainTab('MY_TESTS')}
            className={`pb-3 text-lg font-bold transition-all relative ${mainTab === 'MY_TESTS' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            My Tests
            {mainTab === 'MY_TESTS' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"></div>}
          </button>
          <button
            onClick={() => setMainTab('CATALOG')}
            className={`pb-3 text-lg font-bold transition-all relative ${mainTab === 'CATALOG' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Mock Test Catalog
            {mainTab === 'CATALOG' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"></div>}
          </button>
        </div>

        {mainTab === 'CATALOG' ? (
          <MockCatalog />
        ) : (
          <>
            {/* Test Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {testStats.map((stat, i) => {
            const Icon = stat.iconName === 'FileText' ? FileText : stat.iconName === 'BookOpen' ? BookOpen : stat.iconName === 'RotateCcw' ? RotateCcw : Target;
            return (
              <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <p className="text-[#64748B] text-[11px] font-bold uppercase tracking-wider mb-0.5">{stat.label}</p>
                    <h4 className="text-xl font-bold text-[#0F172A]">{stat.count}</h4>
                    <p className="text-[10px] text-gray-400 font-medium">Tests Available</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-500" />
              </div>
            );
          })}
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
          {testList.filter((test) => {
            if (activeTab === 0) return true; // All
            if (activeTab === 1) return test.type === 'Full Length Test';
            if (activeTab === 2) return test.type === 'Topic Test';
            if (activeTab === 3) return test.type === 'PYQ Test';
            if (activeTab === 4) return test.type === 'Mock Test' || test.type === 'Practice Test';
            if (activeTab === 5) return false; // Saved tests not implemented yet
            return true;
          }).map((test) => {
             const Icon = test.iconColor.includes('blue') ? FileText : test.iconColor.includes('emerald') ? BookOpen : test.iconColor.includes('red') ? RotateCcw : Target;
             return (
              <div key={test.id} className="bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-6 group hover:shadow-md transition-shadow cursor-pointer">
                <div className={`w-14 h-14 rounded-2xl ${test.iconBg} flex items-center justify-center shrink-0`}>
                  <Icon size={24} className={test.iconColor} />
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
                        onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === test.id ? null : test.id); }}
                        className="p-1.5 text-gray-300 hover:text-gray-600 focus:outline-none"
                      >
                        <MoreVertical size={18} />
                      </button>
                      {openMenuId === test.id && (
                        <div className="absolute right-0 top-8 mt-1 w-32 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                            <button onClick={(e) => { e.stopPropagation(); router.push(`/user/tests/${test.id}`); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">View Details</button>
                            <button onClick={async (e) => { 
                                e.stopPropagation(); 
                                try {
                                  const url = `${window.location.origin}/user/tests?test=${test.id}`;
                                  if (navigator.share) {
                                    await navigator.share({ title: test.title, url });
                                  } else if (navigator.clipboard) {
                                    await navigator.clipboard.writeText(url);
                                  }
                                } catch (err) {
                                  console.warn('Share failed', err);
                                } finally {
                                  setOpenMenuId(null);
                                }
                              }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Share</button>
                          </div>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartTest(test);
                    }}
                    disabled={generateTestMutation.isPending}
                    className="bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                    {generateTestMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    Start Test
                  </button>
                </div>
              </div>
             );
          })}
          {testList.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
              <p className="text-gray-500 font-bold">No tests available for your targeted exams.</p>
              <button className="mt-4 text-blue-600 font-bold text-sm hover:underline">Add Target Exams</button>
            </div>
          )}
        </div>
          </>
        )}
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

            <div className="space-y-3">
              <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">
                <Filter size={18} /> Apply Filters
              </button>
            </div>
          </div>
        </div>

        {/* Test Activity */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-[#0F172A] text-[17px]">Your Test Activity</h3>
            <button className="text-blue-600 text-xs font-bold hover:underline">View All</button>
          </div>

          <div className="space-y-5">
            {[
              { label: 'Tests Attempted', value: userActivity.attempted.toString(), icon: <FileText size={16} />, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Average Score', value: userActivity.averageAccuracy, icon: <TrendingUp size={16} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { label: 'Best Score', value: userActivity.bestScore, icon: <Award size={16} />, color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'Total Study Time', value: userActivity.totalStudyTime, icon: <Timer size={16} />, color: 'text-orange-600', bg: 'bg-orange-50' },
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
