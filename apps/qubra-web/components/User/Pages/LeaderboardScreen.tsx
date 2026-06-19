'use client';

import React, { useState, useEffect } from 'react';
import {
  Trophy, TrendingUp, Users, Target,
  ChevronDown, Filter, Calendar, ChevronRight,
  ChevronLeft, ArrowRight, Star, Award,
  Search, MapPin
} from 'lucide-react';

import { useLeaderboard } from '@/features/leaderboard/useLeaderboard';
import { LeaderboardPeriod } from '@/features/leaderboard/leaderboardSchema';
import { useDashboard } from '@/features/dashboard/useDashboard';
import { useAuth } from '@/hooks/auth/useAuth';
import { fetchApi } from '@/lib/api';


export function LeaderboardScreen() {
  const { user } = useAuth();
  const { data: dashboardData } = useDashboard();
  const targetExams = dashboardData?.targetExams || [];

  // 0 = exam tabs, last tab = district
  const [activeTab, setActiveTab] = useState(0);
  const [topLevelTab, setTopLevelTab] = useState<'national' | 'district'>('national');
  const selectedExamId = targetExams[activeTab]?.id || targetExams[0]?.id;
  const [period, setPeriod] = useState<LeaderboardPeriod>("weekly");
  const [limit, setLimit] = useState(50);
  const [districtEntries, setDistrictEntries] = useState<any[]>([]);
  const [districtLoading, setDistrictLoading] = useState(false);

  const { data: leaderboardData, isLoading } = useLeaderboard(
    topLevelTab === 'national' ? selectedExamId : undefined,
    period,
    limit
  );

  useEffect(() => {
    if (topLevelTab !== 'district') return;
    setDistrictLoading(true);
    fetchApi('/api/district?type=leaderboard')
      .then((d: any) => setDistrictEntries(d?.entries ?? []))
      .catch(console.error)
      .finally(() => setDistrictLoading(false));
  }, [topLevelTab]);

  const leaders = topLevelTab === 'district' ? districtEntries : (leaderboardData?.entries || []);
  const isLoading2 = topLevelTab === 'district' ? districtLoading : isLoading;
  const myRank = leaderboardData?.myRank;
  const totalParticipants = leaderboardData?.total || 0;

  const leaderStats = [
    { label: 'My Rank', value: myRank ? `#${myRank}` : 'Unranked', sub: `of ${totalParticipants}`, trend: '-', icon: <Trophy size={18} />, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Percentile', value: myRank ? `Top ${((myRank / totalParticipants) * 100).toFixed(1)}%` : 'N/A', sub: 'overall', trend: '-', icon: <Target size={18} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Total Participants', value: totalParticipants.toLocaleString(), sub: 'this week', trend: '-', icon: <Users size={18} />, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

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

        {/* Top-level Tabs: National vs District */}
        <div className="flex gap-2 mb-3">
          {(['national', 'district'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setTopLevelTab(tab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                topLevelTab === tab ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {tab === 'district' && <MapPin size={14} />}
              {tab === 'national' ? 'National' : 'My District'}
            </button>
          ))}
        </div>

        {/* Exam sub-tabs (only when national selected) */}
        {topLevelTab === 'national' && (
        <div className="flex justify-between items-center border-b border-gray-100">
          <div className="flex gap-8 overflow-x-auto pb-1">
            {targetExams.map((exam, i) => (
              <button
                key={exam.id}
                onClick={() => setActiveTab(i)}
                className={`pb-4 text-sm font-bold transition-all relative whitespace-nowrap ${activeTab === i ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {exam.nameTa || exam.nameEn || exam.code}
                {activeTab === i && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"></div>}
              </button>
            ))}
            {targetExams.length === 0 && (
              <span className="pb-4 text-sm font-bold text-gray-400">Loading exams...</span>
            )}
          </div>
        </div>
        )}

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
              {isLoading2 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500 font-medium">
                    Loading leaderboard...
                  </td>
                </tr>
              ) : leaders.length > 0 ? (
                leaders.map((leader, i) => {
                  const isUser = leader.userId === user?.id;
                  const isTop = leader.rank <= 3;
                  let medal = null;
                  if (leader.rank === 1) medal = <Trophy size={20} className="text-amber-500" />;
                  else if (leader.rank === 2) medal = <Trophy size={20} className="text-slate-400" />;
                  else if (leader.rank === 3) medal = <Trophy size={20} className="text-orange-600" />;

                  return (
                    <tr key={leader.userId} className={`group transition-colors ${isUser ? 'bg-blue-50/50' : 'hover:bg-gray-50/50'}`}>
                      <td className="px-6 py-4">
                        {medal ? (
                          <div className="flex items-center justify-center">{medal}</div>
                        ) : (
                          <span className={`text-xs font-bold ${isUser ? 'text-blue-600' : 'text-gray-400'}`}>{leader.rank}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={leader.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${leader.displayName}`}
                            className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200"
                            alt={leader.displayName || "User"}
                          />
                          <span className={`text-xs font-bold ${isUser ? 'text-blue-600' : 'text-[#0F172A]'}`}>{leader.displayName || "Anonymous User"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-black ${isTop ? 'text-blue-600' : isUser ? 'text-blue-600' : 'text-[#0F172A]'}`}>{leader.score}</span>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-emerald-500">-</td>
                      <td className="px-6 py-4 text-xs font-bold text-[#0F172A]">-</td>
                      <td className="px-6 py-4 text-xs font-bold">
                        <span className="text-gray-400">-</span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500 font-medium">
                    No leaderboard data available for this exam.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Infinite Loading / Load More */}
          {leaders.length >= limit && (
            <div className="p-6 border-t border-gray-100 flex justify-center items-center">
              <button 
                onClick={() => setLimit(prev => prev + 50)}
                className="px-6 py-2.5 rounded-xl text-sm font-bold bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-colors shadow-sm flex items-center gap-2"
              >
                {isLoading ? 'Loading...' : 'Load More Users'}
                {!isLoading && <ChevronDown size={16} />}
              </button>
            </div>
          )}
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
                <select 
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-700 appearance-none outline-none"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as LeaderboardPeriod)}
                >
                  <option value="daily">Today</option>
                  <option value="weekly">This Week</option>
                  <option value="monthly">This Month</option>
                  <option value="all_time">All Time</option>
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
            {leaders.slice(0, 3).map((leader, i) => {
              let medal = null;
              if (leader.rank === 1) medal = <Trophy size={20} className="text-amber-500" />;
              else if (leader.rank === 2) medal = <Trophy size={20} className="text-slate-400" />;
              else if (leader.rank === 3) medal = <Trophy size={20} className="text-orange-600" />;
              
              return (
              <div key={leader.userId} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {medal ? medal : <span className="text-xs font-bold text-gray-400">{leader.rank}</span>}
                  <img
                    src={leader.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${leader.displayName}`}
                    className="w-8 h-8 rounded-full bg-gray-100"
                    alt=""
                  />
                  <span className="text-xs font-bold text-[#0F172A] truncate w-24">{leader.displayName || "Anonymous"}</span>
                </div>
                <span className="text-xs font-black text-blue-600">{leader.score}</span>
              </div>
            )})}
          </div>
          <button className="w-full py-3 rounded-xl border border-gray-100 text-blue-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
            View All Leaders <ArrowRight size={14} />
          </button>
        </div>

      </div>
    </div>
  );
}
