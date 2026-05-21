'use client';

import React, { useState } from 'react';
import {
  Trophy, TrendingUp, Users, Target,
  ChevronDown, Filter, Calendar, ChevronRight,
  ChevronLeft, ArrowRight, Star, Award,
  Search
} from 'lucide-react';

const leaderStats = [
  { label: 'My Rank', value: '#142', sub: 'of 12,530', trend: '↑ 32', icon: <Trophy size={18} />, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'Percentile', value: 'Top 81.24%', sub: 'better than last week', trend: '↑ 5.32%', icon: <Target size={18} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'Score', value: '8124', sub: 'this week', trend: '↑ 428', icon: <Star size={18} />, color: 'text-orange-600', bg: 'bg-orange-50' },
  { label: 'Total Participants', value: '12,530', sub: 'this week', trend: '↑ 1,250', icon: <Users size={18} />, color: 'text-blue-600', bg: 'bg-blue-50' },
];

const leaders = [
  { rank: 1, name: 'Arun Prakash', score: 9524, accuracy: '96%', tests: 28, trend: '↑ 12', trendColor: 'text-emerald-500', isTop: true, medal: <Trophy size={20} className="text-amber-500" /> },
  { rank: 2, name: 'Priya Natarajan', score: 9187, accuracy: '94%', tests: 26, trend: '↑ 8', trendColor: 'text-emerald-500', isTop: true, medal: <Trophy size={20} className="text-slate-400" /> },
  { rank: 3, name: 'Vigneshwaran S', score: 8891, accuracy: '93%', tests: 24, trend: '↑ 5', trendColor: 'text-emerald-500', isTop: true, medal: <Trophy size={20} className="text-orange-600" /> },
  { rank: 4, name: 'Karthik M', score: 8723, accuracy: '92%', tests: 23, trend: '↓ 1', trendColor: 'text-rose-500' },
  { rank: 5, name: 'Sneha R', score: 8456, accuracy: '90%', tests: 25, trend: '↑ 3', trendColor: 'text-emerald-500' },
  { rank: 142, name: 'Satish Kumar (You)', score: 8124, accuracy: '88%', tests: 24, trend: '↑ 32', trendColor: 'text-emerald-500', isUser: true },
  { rank: 143, name: 'Dinesh Kumar', score: 8102, accuracy: '87%', tests: 21, trend: '↓ 4', trendColor: 'text-rose-500' },
  { rank: 144, name: 'Monisha A', score: 8088, accuracy: '87%', tests: 22, trend: '–', trendColor: 'text-gray-400' },
  { rank: 145, name: 'Gokul S', score: 8051, accuracy: '86%', tests: 20, trend: '↑ 2', trendColor: 'text-emerald-500' },
];

export function LeaderboardScreen() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="flex flex-col lg:flex-row gap-6">

      {/* Main Content */}
      <div className="flex-1 space-y-6">

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {leaderStats.map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-8 h-8 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  {stat.icon}
                </div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</span>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <h4 className="text-2xl font-bold text-[#0F172A]">{stat.value}</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">{stat.sub}</p>
                </div>
                <span className="text-emerald-500 text-[10px] font-bold mb-1">{stat.trend}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Categories Tab */}
        <div className="flex justify-between items-center border-b border-gray-100">
          <div className="flex gap-8">
            {['Overall', 'General Studies', 'Aptitude', 'Indian Polity', 'History', 'Geography', 'Current Affairs'].map((tab, i) => (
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
        </div>

        {/* Leaderboard Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Rank</th>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Score</th>
                <th className="px-6 py-4">Accuracy</th>
                <th className="px-6 py-4">Tests</th>
                <th className="px-6 py-4">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leaders.map((leader, i) => (
                <tr key={i} className={`group transition-colors ${leader.isUser ? 'bg-blue-50/50' : 'hover:bg-gray-50/50'}`}>
                  <td className="px-6 py-4">
                    {leader.medal ? (
                      <div className="flex items-center justify-center">{leader.medal}</div>
                    ) : (
                      <span className={`text-xs font-bold ${leader.isUser ? 'text-blue-600' : 'text-gray-400'}`}>{leader.rank}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${leader.name}`}
                        className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200"
                        alt={leader.name}
                      />
                      <span className={`text-xs font-bold ${leader.isUser ? 'text-blue-600' : 'text-[#0F172A]'}`}>{leader.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-black ${leader.isTop ? 'text-blue-600' : leader.isUser ? 'text-blue-600' : 'text-[#0F172A]'}`}>{leader.score}</span>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-emerald-500">{leader.accuracy}</td>
                  <td className="px-6 py-4 text-xs font-bold text-[#0F172A]">{leader.tests}</td>
                  <td className="px-6 py-4 text-xs font-bold">
                    <span className={leader.trendColor}>{leader.trend}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="p-6 border-t border-gray-100 flex justify-center items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-gray-600"><ChevronLeft size={18} /></button>
            <div className="flex gap-2">
              <button className="w-8 h-8 rounded-lg text-xs font-bold bg-gray-50 text-gray-500">1</button>
              <span className="text-gray-300">...</span>
              <button className="w-8 h-8 rounded-lg text-xs font-bold bg-gray-50 text-gray-500">13</button>
              <button className="w-8 h-8 rounded-lg text-xs font-bold bg-blue-600 text-white">14</button>
              <button className="w-8 h-8 rounded-lg text-xs font-bold bg-gray-50 text-gray-500">15</button>
              <span className="text-gray-300">...</span>
              <button className="w-8 h-8 rounded-lg text-xs font-bold bg-gray-50 text-gray-500">251</button>
            </div>
            <button className="p-2 text-gray-400 hover:text-gray-600"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>

      {/* Sidebar Content */}
      <div className="w-full lg:w-[380px] space-y-6">

        {/* Keep going Card */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
          <h3 className="font-bold text-[#0F172A] text-lg mb-2">Keep going, Satish!</h3>
          <p className="text-gray-500 text-xs font-medium mb-6 leading-relaxed">You&apos;re doing great. Improve your score to climb the leaderboard.</p>

          <div className="space-y-2 mb-2">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
              <span className="text-gray-400">Next Milestone: Top 100</span>
              <span className="text-blue-600">8124 / 8500</span>
            </div>
            <div className="h-1.5 w-full bg-white rounded-full overflow-hidden border border-blue-100">
              <div className="h-full bg-blue-600 rounded-full shadow-[0_0_8px_rgba(37,99,235,0.4)]" style={{ width: '82%' }}></div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-[#0F172A] text-[17px]">Filters</h3>
            <button className="text-blue-600 text-xs font-bold hover:underline">Clear All</button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Time Period</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none">
                  <option>This Week</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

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
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Category</label>
              <div className="relative">
                <select className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none">
                  <option>Overall</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">
              Apply Filters
            </button>
          </div>
        </div>

        {/* Top 3 This Week */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-[#0F172A] text-[17px] mb-6">Top 3 This Week</h3>
          <div className="space-y-5 mb-6">
            {leaders.slice(0, 3).map((leader, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {leader.medal ? leader.medal : <span className="text-xs font-bold text-gray-400">{leader.rank}</span>}
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${leader.name}`}
                    className="w-8 h-8 rounded-full bg-gray-100"
                    alt=""
                  />
                  <span className="text-xs font-bold text-[#0F172A] truncate w-24">{leader.name}</span>
                </div>
                <span className="text-xs font-black text-blue-600">{leader.score}</span>
              </div>
            ))}
          </div>
          <button className="w-full py-3 rounded-xl border border-gray-100 text-blue-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
            View All Leaders <ArrowRight size={14} />
          </button>
        </div>

      </div>
    </div>
  );
}
