'use client';

import React, { useState } from 'react';
import {
  BarChart3, TrendingUp, Award, Target, Timer,
  ChevronDown, Filter, Calendar, ChevronRight,
  PieChart as PieChartIcon, Brain
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { useDashboard } from '@/features/dashboard/useDashboard';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { AiInsightsTab } from './AiInsightsTab';

export function AnalyticsScreen() {
  const { data: analytics, isLoading } = useDashboard();
  const [activeTab, setActiveTab] = useState<'overview' | 'insights'>('overview');

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <LoadingSkeleton className="h-[120px]" />
          <LoadingSkeleton className="h-[120px]" />
          <LoadingSkeleton className="h-[120px]" />
          <LoadingSkeleton className="h-[120px]" />
          <LoadingSkeleton className="h-[120px]" />
        </div>
        <LoadingSkeleton className="h-[400px]" />
      </div>
    );
  }

  if (!analytics) {
    return <EmptyState title="No Analytics Available" description="We could not load your analytics at this time." />;
  }

  // Derived stats from DB
  const attempts = analytics.recentAttempts || [];
  const totalTests = attempts.length;
  const avgScore = attempts.length > 0 ? Math.round(attempts.reduce((acc, a) => acc + Number(a.score), 0) / attempts.length) : 0;
  const bestScore = attempts.length > 0 ? Math.max(...attempts.map(a => Number(a.score))) : 0;
  const avgAccuracy = attempts.length > 0 ? Math.round(attempts.reduce((acc, a) => acc + Number(a.accuracy), 0) / attempts.length) : 0;

  // Dynamic performance data
  const dynamicPerformanceData = attempts.slice().reverse().map(a => ({
    name: new Date(a.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
    score: Number(a.score),
    accuracy: Number(a.accuracy)
  }));

  const finalPerformanceData = dynamicPerformanceData;

  return (
    <div className="space-y-6">
      
      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
        <button 
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'overview' ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          Overview
        </button>
        <button 
          onClick={() => setActiveTab('insights')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            activeTab === 'insights' ? 'bg-purple-600 text-white shadow-md shadow-purple-200' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <Brain size={16} />
          AI Insights
        </button>
      </div>

      {activeTab === 'insights' ? (
        <AiInsightsTab />
      ) : (
        <>
          {/* Top Stats */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Tests Attempted', value: totalTests.toString(), trend: '-', icon: <BarChart3 size={18} />, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Average Score', value: `${avgScore}%`, trend: '-', icon: <TrendingUp size={18} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Best Score', value: `${bestScore}%`, trend: '-', icon: <Award size={18} />, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Accuracy', value: `${avgAccuracy}%`, trend: '-', icon: <Target size={18} />, color: 'text-rose-600', bg: 'bg-rose-50' },
          { label: 'Total Study Time', value: '-', trend: '-', icon: <Timer size={18} />, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-8 h-8 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center`}>
                {stat.icon}
              </div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</span>
            </div>
            <div className="flex items-end justify-between">
              <h4 className="text-2xl font-bold text-[#0F172A]">{stat.value}</h4>
              <div className="flex flex-col items-end">
                <span className="text-emerald-500 text-[10px] font-bold">{stat.trend}</span>
                <span className="text-[8px] text-gray-300 font-bold uppercase">vs last 30 days</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Performance Overview */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-[#0F172A] text-lg">Performance Overview</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                  <span className="text-xs font-bold text-gray-400">Average Score (%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-xs font-bold text-gray-400">Accuracy (%)</span>
                </div>
              </div>
              <button className="flex items-center gap-2 text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                Daily <ChevronDown size={14} />
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            {finalPerformanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={finalPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94A3B8', fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94A3B8', fontWeight: 600 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    labelStyle={{ fontWeight: 'bold', color: '#0F172A', marginBottom: '4px' }}
                  />
                  <Line type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={3} dot={{ r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="accuracy" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No Data" description="Take tests to see your performance overview over time." />
            )}
          </div>
        </div>

        {/* Subject Wise Performance */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-[#0F172A] text-lg">Subject Wise Performance</h3>
            <button className="text-blue-600 text-xs font-bold hover:underline">View All</button>
          </div>

          <div className="space-y-6 flex-1">
            {analytics.weakTopics && analytics.weakTopics.length > 0 ? analytics.weakTopics.map((subject, index) => {
              const icons = [
                <BarChart3 key="chart" size={14} />,
                <TrendingUp key="trend" size={14} />,
                <Award key="award" size={14} />,
                <Timer key="timer" size={14} />,
                <Target key="target" size={14} />
              ];
              const colors = ['bg-rose-500', 'bg-orange-500', 'bg-purple-600', 'bg-blue-600', 'bg-emerald-600'];
              return (
              <div key={subject.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-md bg-opacity-10 ${colors[index % colors.length].replace('bg-', 'bg-opacity-10 bg-')} ${colors[index % colors.length].replace('bg-', 'text-')} flex items-center justify-center`}>
                      {icons[index % icons.length]}
                    </div>
                    <span className="text-xs font-bold text-[#0F172A]">{subject.name_en || subject.name_ta}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-[#0F172A]">{subject.accuracy}%</span>
                    <span className="text-[10px] font-bold text-gray-300">({subject.attempt_count} attempts)</span>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-gray-50 rounded-full overflow-hidden">
                  <div className={`h-full ${colors[index % colors.length]} rounded-full`} style={{ width: `${subject.accuracy}%` }}></div>
                </div>
              </div>
            )}) : (
              <div className="text-xs font-bold text-gray-400 text-center py-8">Not enough data to show weak topics</div>
            )}
          </div>
        </div>
      </div>

      {/* Second Row Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Score Trend */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-[#0F172A] text-lg">Score Trend</h3>
            <button className="flex items-center gap-2 text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
              All Tests <ChevronDown size={14} />
            </button>
          </div>
          <div className="h-48 w-full">
            <EmptyState title="No Data" description="Score trends will appear here as you take tests." />
          </div>
        </div>

        {/* Accuracy Trend */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-[#0F172A] text-lg">Accuracy Trend</h3>
            <button className="flex items-center gap-2 text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
              All Tests <ChevronDown size={14} />
            </button>
          </div>
          <div className="h-48 w-full">
            <EmptyState title="No Data" description="Accuracy trends will appear here as you take tests." />
          </div>
        </div>

        {/* Strength vs Weakness */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <h3 className="font-bold text-[#0F172A] text-lg mb-8">Strength vs Weakness</h3>
          <div className="flex-1 flex items-center justify-center relative min-h-[200px]">
            <EmptyState title="No Data" description="Strengths & Weaknesses will appear here once enough data is collected." />
          </div>
        </div>
      </div>

      {/* Third Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Tests Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-bold text-[#0F172A] text-lg">Recent Tests</h3>
            <button className="text-blue-600 text-xs font-bold hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Test Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Score</th>
                  <th className="px-6 py-4">Accuracy</th>
                  <th className="px-6 py-4">Rank</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {attempts.length > 0 ? attempts.map((test, i) => (
                  <tr key={i} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-[#0F172A] group-hover:text-blue-600 transition-colors">Mock Test {test.id.substring(0, 8)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase">Topic Test</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-emerald-600">{Number(test.score)}</span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-[#0F172A]">{Number(test.accuracy)}%</td>
                    <td className="px-6 py-4 text-xs font-bold text-[#0F172A]">-</td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-400">{new Date(test.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-gray-300 hover:text-blue-600"><ChevronRight size={16} /></button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-xs font-bold text-gray-400">No recent tests found. Take a test to see analytics here.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Study Time Distribution */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-[#0F172A] text-lg">Study Time Distribution</h3>
            <button className="flex items-center gap-2 text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
              This Week <ChevronDown size={14} />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center relative min-h-[200px]">
            <EmptyState title="No Data" description="Study time distribution will be tracked here once you interact with materials." />
          </div>
        </div>

      </div>
      </>
      )}
    </div>
  );
}
