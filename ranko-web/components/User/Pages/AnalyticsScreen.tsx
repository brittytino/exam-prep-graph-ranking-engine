'use client';

import React from 'react';
import {
  BarChart3, TrendingUp, Award, Target, Timer,
  ChevronDown, Filter, Calendar, ChevronRight,
  PieChart as PieChartIcon
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { useDashboard } from '@/features/dashboard/useDashboard';

const performanceData = [
  { name: '19 Apr', score: 35, accuracy: 20 },
  { name: '24 Apr', score: 45, accuracy: 30 },
  { name: '29 Apr', score: 40, accuracy: 25 },
  { name: '4 May', score: 65, accuracy: 45 },
  { name: '9 May', score: 55, accuracy: 38 },
  { name: '14 May', score: 78, accuracy: 55 },
  { name: '19 May', score: 70, accuracy: 50 },
];

const scoreTrendData = [
  { name: '20 Apr', score: 58 },
  { name: '23 Apr', score: 62 },
  { name: '26 Apr', score: 71 },
  { name: '29 Apr', score: 65 },
  { name: '2 May', score: 74 },
  { name: '5 May', score: 68 },
  { name: '8 May', score: 82 },
  { name: '11 May', score: 76 },
  { name: '14 May', score: 72 },
  { name: '17 May', score: 78 },
];

const strengthData = [
  { name: 'Strong', value: 5, color: '#10B981' },
  { name: 'Average', value: 4, color: '#F59E0B' },
  { name: 'Weak', value: 3, color: '#EF4444' },
];

const studyTimeData = [
  { name: 'General Studies', value: 435, color: '#3B82F6' },
  { name: 'Aptitude', value: 270, color: '#F59E0B' },
  { name: 'Indian Polity', value: 200, color: '#A855F7' },
  { name: 'Current Affairs', value: 130, color: '#10B981' },
  { name: 'Other', value: 87, color: '#94A3B8' },
];

export function AnalyticsScreen() {
  const { data: analytics, isLoading } = useDashboard();

  if (isLoading || !analytics) {
    return <div className="p-8 text-center text-gray-500">Loading analytics...</div>;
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

  // Use dynamic or fallback
  const finalPerformanceData = dynamicPerformanceData.length > 0 ? dynamicPerformanceData : performanceData;

  return (
    <div className="space-y-6">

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
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="score" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={20}>
                  {scoreTrendData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === scoreTrendData.length - 1 ? '#2563EB' : '#93C5FD'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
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
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="score" fill="#10B981" radius={[4, 4, 0, 0]} barSize={20}>
                  {scoreTrendData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === scoreTrendData.length - 1 ? '#059669' : '#6EE7B7'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Strength vs Weakness */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <h3 className="font-bold text-[#0F172A] text-lg mb-8">Strength vs Weakness</h3>
          <div className="flex-1 flex items-center justify-center relative">
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
              <span className="text-3xl font-black text-[#0F172A]">12</span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Subjects</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={strengthData}
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {strengthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-1 gap-3 mt-4">
            {strengthData.map((item) => (
              <div key={item.name} className="flex justify-between items-center px-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-xs font-bold text-gray-500">{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">{item.value}</span>
                  <span className="text-[10px] font-bold text-gray-300">({Math.round((item.value / 12) * 100)}%)</span>
                </div>
              </div>
            ))}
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

          <div className="flex-1 flex items-center justify-center relative">
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
              <span className="text-2xl font-black text-[#0F172A]">18h</span>
              <span className="text-2xl font-black text-[#0F172A]">42m</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={studyTimeData}
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {studyTimeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-4 mt-6">
            {studyTimeData.map((item) => (
              <div key={item.name} className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-xs font-bold text-gray-500">{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">{Math.floor(item.value / 60)}h {item.value % 60}m</span>
                  <span className="text-[10px] font-bold text-gray-300">({Math.round((item.value / 1122) * 100)}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
