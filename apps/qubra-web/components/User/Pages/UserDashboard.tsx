'use client';

import React from 'react';
import {
  Check, ArrowRight, FileText, ChevronLeft, ChevronRight, Target, BookOpen,
  Play, Download, Bookmark, Flame
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

import { useAuth } from '@/hooks/auth/useAuth';
import { useDashboard } from '@/features/dashboard/useDashboard';
import { useIntelligence } from '@/features/dashboard/useIntelligence';
import { useRouter } from 'next/navigation';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { fetchApi } from '@/lib/api';

// ─── TNPSC Alerts Widget ──────────────────────────────────────────────────────

function TNPSCAlertsWidget() {
  const [alerts, setAlerts] = React.useState<any[]>([]);
  const [filter, setFilter] = React.useState<string>('ALL');
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadAlerts = async () => {
      try {
        const data = await fetchApi('/api/alerts/tnpsc');
        setAlerts(data);
      } catch (e) {
        console.error('Failed to load TNPSC alerts', e);
      } finally {
        setLoading(false);
      }
    };
    loadAlerts();
  }, []);

  const filteredAlerts = alerts.filter(a => filter === 'ALL' || a.alertType === filter);

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col h-[400px]">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-[#0F172A] text-[17px] mb-1">TNPSC Alerts</h3>
          <p className="text-[#64748B] text-xs font-medium">Latest official updates</p>
        </div>
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
          className="text-xs font-bold bg-gray-50 border border-gray-200 text-gray-700 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="ALL">All Alerts</option>
          <option value="EXAM_DATE">Exam Dates</option>
          <option value="HALL_TICKET">Hall Tickets</option>
          <option value="RESULT">Results</option>
          <option value="NOTIFICATION">Notifications</option>
        </select>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4 no-scrollbar">
        {loading ? (
          <div className="animate-pulse space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="h-16 bg-gray-50 rounded-xl w-full"></div>
            ))}
          </div>
        ) : filteredAlerts.length > 0 ? (
          filteredAlerts.map(alert => (
            <div key={alert.id} className="p-3 border border-gray-100 rounded-xl hover:bg-blue-50/50 transition-colors cursor-pointer group relative overflow-hidden">
              <div className={`absolute top-0 left-0 w-1 h-full ${
                alert.alertType === 'EXAM_DATE' ? 'bg-red-500' :
                alert.alertType === 'HALL_TICKET' ? 'bg-orange-500' :
                alert.alertType === 'RESULT' ? 'bg-green-500' : 'bg-blue-500'
              }`} />
              <div className="pl-3">
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-[10px] font-black uppercase tracking-wider ${
                    alert.alertType === 'EXAM_DATE' ? 'text-red-600' :
                    alert.alertType === 'HALL_TICKET' ? 'text-orange-600' :
                    alert.alertType === 'RESULT' ? 'text-green-600' : 'text-blue-600'
                  }`}>
                    {alert.alertType.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] font-bold text-gray-400">
                    {new Date(alert.datePosted).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-[#0F172A] leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors">
                  {alert.titleEn}
                </h4>
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
            <Bookmark className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-sm font-medium">No alerts found</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────

export function UserDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  
  const { data: dashboardData, isLoading: isDashboardLoading } = useDashboard();
  const { data: intelligenceData, isLoading: isIntelligenceLoading } = useIntelligence();
  
  React.useEffect(() => {
    if (dashboardData?.onboardingRequired) {
      router.push('/onboarding');
    }
  }, [dashboardData, router]);

  if (isDashboardLoading || isIntelligenceLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <LoadingSkeleton className="h-[180px]" />
          <LoadingSkeleton className="h-[180px]" />
          <LoadingSkeleton className="h-[180px]" />
        </div>
        <LoadingSkeleton className="h-[400px]" />
      </div>
    );
  }

  const currentStreak = dashboardData?.streak?.current_streak || 0;
  const bestStreak = dashboardData?.streak?.best_streak || 0;
  
  // Merge weak topics from dashboard analytics + concept mastery
  const weakTopics = dashboardData?.weakTopics || [];
  
  const dailySession = dashboardData?.dailySession;
  const recentAttempts = dashboardData?.recentAttempts || [];

  const performanceData = recentAttempts.slice().reverse().map(attempt => ({
    name: new Date(attempt.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
    value: attempt.score
  }));

  const totalTests = recentAttempts.length;
  const avgAccuracy = totalTests > 0 
    ? Math.round(recentAttempts.reduce((acc, curr) => acc + curr.accuracy, 0) / totalTests)
    : 0;
  const avgScore = totalTests > 0
    ? Math.round(recentAttempts.reduce((acc, curr) => acc + curr.score, 0) / totalTests)
    : 0;

  // Real intelligence data
  const recommendedMaterials = intelligenceData?.recommendations || [];
  const continueLearningMaterial = recommendedMaterials.find((r: any) => r.type === 'material');
  const upcomingTests: any[] = []; // No endpoint yet, zero mock data policy

  return (
    <div className="space-y-6">

      {/* Row 1: Top Cards Row - Full Width */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Streak Card */}
        <div className="bg-gradient-to-br from-[#1D4ED8] to-[#2563EB] rounded-2xl p-5 text-white shadow-lg shadow-blue-500/20 relative overflow-hidden h-[180px] flex flex-col justify-between">
          <div className="relative z-10">
            <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
              <Flame size={20} className="text-orange-400" /> {currentStreak} Day Streak
            </h3>
            <p className="text-blue-100 text-sm mb-4 font-medium">
              {currentStreak > 0 ? "You're doing great! Keep it up." : "Start your streak today!"}
            </p>

            <div className="flex justify-between items-center px-1">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => (
                <div key={day} className="flex flex-col items-center gap-1.5">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-sm ${currentStreak > 0 ? 'bg-white text-blue-600' : 'bg-blue-700/50 text-blue-100'}`}>
                    {currentStreak > 0 ? <Check size={16} strokeWidth={3} /> : <span className="text-sm font-bold">-</span>}
                  </div>
                  <span className="text-[10px] font-bold text-blue-100 uppercase">{day}</span>
                </div>
              ))}
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-8 h-8 rounded-lg bg-blue-700/50 flex items-center justify-center text-blue-100 font-bold text-sm">
                  -
                </div>
                <span className="text-[10px] font-bold text-blue-200 uppercase">Sat</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-8 h-8 rounded-lg bg-blue-700/50 flex items-center justify-center text-blue-100 font-bold text-sm">
                  -
                </div>
                <span className="text-[10px] font-bold text-blue-200 uppercase">Sun</span>
              </div>
            </div>
          </div>
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl"></div>
        </div>

        {/* Daily Mini Test */}
        <div className="bg-[#F0F7FF] border border-blue-50 rounded-2xl p-5 relative overflow-hidden h-[180px] flex flex-col justify-between">
          <div className="relative z-10 w-2/3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-blue-600 mb-3 shadow-sm border border-blue-100/50">
              <Target size={20} />
            </div>
            <h3 className="font-bold text-[#1D4ED8] text-[18px] mb-1 leading-tight">Start Daily Mini Test</h3>
            <p className="text-[#64748B] text-xs font-medium mb-5">10 Questions • 10 Minutes</p>

            <button 
              className="flex items-center gap-2 text-[#1D4ED8] font-bold text-sm hover:bg-white transition-all bg-white/80 px-5 py-2.5 rounded-xl shadow-sm border border-white w-fit"
              onClick={() => router.push(dailySession?.test_session_id ? `/test/live?sessionId=${dailySession.test_session_id}` : '/daily')}
            >
              {dailySession?.test_session_id ? "Resume Session" : "Start Now"} <ArrowRight size={14} />
            </button>
          </div>
          <img
            src="/assets/target.png"
            alt="Target"
            className="absolute right-0 bottom-0 w-36 h-36 object-contain"
          />
        </div>

        {/* Today's Concept */}
        <div className="bg-[#F0FDF4] border border-emerald-50 rounded-2xl p-5 relative overflow-hidden h-[180px] flex flex-col justify-between">
          <div className="relative z-10 w-2/3">
            <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] flex items-center justify-center text-[#166534] mb-3 shadow-sm border border-emerald-100/50">
              <BookOpen size={20} />
            </div>
            <h3 className="font-bold text-[#0F172A] text-sm mb-0.5">Focus Concept</h3>
            <p className="text-[#0F172A] font-black text-[17px] mb-1 leading-tight truncate">
              {intelligenceData?.weakConcepts?.[0]?.topic?.nameEn || "General Concepts"}
            </p>
            <p className="text-[#64748B] text-xs font-medium mb-5 truncate">
              {intelligenceData?.weakConcepts?.[0]?.topic?.nameTa || "Revision Recommended"}
            </p>

            <button className="flex items-center gap-1.5 text-[#1D4ED8] font-bold text-[16px] hover:underline group">
              Start Practice <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <img
            src="/assets/building.png"
            alt="Building"
            className="absolute right-2 bottom-0 w-32 h-32 object-contain"
          />
        </div>
      </div>

      {/* Row 2: Main Layout with Sidebar aligned to Stats */}
      <div className="flex flex-col xl:flex-row gap-6">

        {/* Left Column (Main Content) */}
        <div className="flex-1 space-y-6">

          {/* Stats Row */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {[
              { label: 'Accuracy', value: `${avgAccuracy}%`, trend: '-', color: 'text-emerald-500' },
              { label: 'Rank', value: 'N/A', trend: '-', color: 'text-emerald-500' },
              { label: 'Tests Completed', value: totalTests.toString(), trend: '-', color: 'text-emerald-500' },
              { label: 'Study Time', value: '-', trend: '-', color: 'text-emerald-500' },
              { label: 'Questions Solved', value: '0', trend: '-', color: 'text-emerald-500' },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col">
                <p className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-end gap-1.5">
                  <h4 className="text-xl font-black text-slate-900">{stat.value}</h4>
                  <span className={`${stat.color} text-[10px] font-bold flex items-center mb-0.5`}>{stat.trend !== '-' ? stat.trend : ''}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Side-by-Side: Continue Learning & Weak Topics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Continue Learning */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col h-full">
              <div className="mb-8">
                <h3 className="font-bold text-[#0F172A] text-[17px] mb-1">Continue Learning</h3>
                <p className="text-[#64748B] text-xs font-medium">Pick up where you left off</p>
              </div>

              <div className="bg-[#F8FAFC] rounded-2xl p-5 flex gap-4 items-center mb-8 border border-gray-50">
                <div className="w-16 h-16 bg-white rounded-2xl flex flex-col items-center justify-center relative shadow-sm shrink-0 border border-gray-100">
                  <FileText className="w-10 h-10 text-blue-500" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-[#0F172A] text-[16px] mb-0.5">
                    {continueLearningMaterial ? 'Continue from where you left off' : 'No recent material'}
                  </h4>
                  <p className="text-[#64748B] text-xs font-medium">Study Notes</p>
                </div>
                <button 
                  className="bg-white text-blue-600 font-bold text-[13px] border border-blue-100 rounded-xl px-5 py-2.5 hover:bg-blue-50 transition-all shadow-sm disabled:opacity-50"
                  disabled={!continueLearningMaterial}
                >
                  Continue
                </button>
              </div>

              <div className="mt-auto">
                <div className="flex justify-between items-center mb-2.5">
                  <span className="text-[#0F172A] text-[11px] font-black uppercase tracking-wider text-gray-400">0% Completed</span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full shadow-[0_0_8px_rgba(37,99,235,0.3)]" style={{ width: '0%' }}></div>
                </div>
              </div>
            </div>

            {/* Weak Topics */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="font-bold text-[#0F172A] text-[17px] mb-1">Weak Topics</h3>
                  <p className="text-[#64748B] text-xs font-medium">Focus more on these topics</p>
                </div>
                <button className="text-blue-600 font-bold text-[11px] hover:underline uppercase tracking-widest">View All</button>
              </div>

              <div className="space-y-6">
                {weakTopics.length > 0 ? (
                  weakTopics.map((topic, i) => {
                    const colors = [
                      { color: 'bg-blue-600', icon: 'bg-blue-50 text-blue-600' },
                      { color: 'bg-blue-400', icon: 'bg-blue-50 text-blue-400' },
                      { color: 'bg-purple-500', icon: 'bg-purple-50 text-purple-500' },
                      { color: 'bg-orange-500', icon: 'bg-orange-50 text-orange-500' },
                    ];
                    const theme = colors[i % colors.length] || colors[0];
                    return (
                      <div key={topic.id} className="flex items-center gap-4">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${theme.icon}`}>
                          <BookOpen size={14} />
                        </div>
                        <span className="text-[#0F172A] text-[14px] font-bold w-24 truncate" title={topic.name_en || topic.name_ta}>
                          {topic.name_en || topic.name_ta}
                        </span>
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className={`h-full ${theme.color} rounded-full`} style={{ width: `${Math.round(topic.accuracy)}%` }}></div>
                        </div>
                        <span className="text-[#0F172A] text-xs font-black w-8 text-right">{Math.round(topic.accuracy)}%</span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-500 text-sm italic">Take more tests to see your weak topics.</p>
                )}
              </div>
            </div>
          </div>

          {/* Recommended & Upcoming Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recommended */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-[#0F172A] text-[17px] mb-6">Recommended for You</h3>
              <div className="flex gap-4">
                {isIntelligenceLoading ? (
                  <p className="text-gray-500 text-sm italic">Loading recommendations...</p>
                ) : recommendedMaterials && recommendedMaterials.length > 0 ? (
                  recommendedMaterials.map((rec: any, idx: number) => (
                    <div key={rec.id || idx} className="flex-1 bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                      <div className="h-24 bg-[#F8FAFC] relative flex items-center justify-center p-4">
                        <span className={`absolute top-2 left-2 text-white text-[9px] font-bold px-1.5 py-0.5 rounded ${rec.type === 'revision' ? 'bg-orange-500' : 'bg-blue-600'}`}>
                          {rec.type.toUpperCase()}
                        </span>
                        <div className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm">
                          {rec.type === 'revision' ? <Check className="text-orange-500" /> : <FileText className="text-blue-500" />}
                        </div>
                      </div>
                      <div className="p-3">
                        <h4 className="font-bold text-[#0F172A] text-xs mb-1 line-clamp-2">{rec.reason}</h4>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm italic">No recommendations yet.</p>
                )}
              </div>
            </div>

            {/* Upcoming Tests */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-start mb-6">
                <h3 className="font-bold text-[#0F172A] text-[17px]">Upcoming Tests</h3>
                <button className="text-blue-600 font-bold text-[11px] hover:underline uppercase tracking-widest">View All</button>
              </div>
              <div className="space-y-4">
                {upcomingTests.length > 0 ? upcomingTests.map((test, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="flex flex-col items-center justify-center bg-red-50 text-red-600 rounded-xl w-11 h-11 shrink-0">
                      <span className="text-[9px] font-black leading-none mb-0.5 uppercase">{test.month}</span>
                      <span className="text-[16px] font-black leading-none">{test.date}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-400 text-[10px] font-bold mb-0.5 uppercase tracking-tight">{test.title}</p>
                      <h4 className="font-bold text-[#0F172A] text-sm leading-tight">{test.subtitle}</h4>
                    </div>
                    <button className="text-blue-600 font-bold text-[11px] border border-gray-100 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors">Start</button>
                  </div>
                )) : (
                  <p className="text-gray-500 text-sm italic">No upcoming tests scheduled.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Sidebar) - Vertically aligned with Stats Row */}
        <div className="w-full xl:w-[320px] space-y-6">

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h3 className="font-bold text-[#0F172A] text-[17px] mb-6">Recent Activity</h3>
            <div className="space-y-6">
              {recentAttempts.length > 0 ? recentAttempts.slice(0, 4).map((attempt, i) => (
                <div key={attempt.id || i} className="flex gap-3.5">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-blue-50 text-blue-600`}>
                    <FileText size={18} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-[#0F172A] text-[13px] leading-tight">Test Attempt</h4>
                      <span className={`text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded text-[10px] font-black shrink-0 ml-2`}>
                        {attempt.score}/{attempt.max_score}
                      </span>
                    </div>
                    <p className="text-gray-400 text-[11px] font-bold mt-1 uppercase tracking-tight">Completed • {new Date(attempt.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              )) : (
                <p className="text-gray-500 text-sm italic">No recent activity found.</p>
              )}
            </div>
            <button className="text-blue-600 font-bold text-[11px] flex items-center gap-1 mt-8 hover:underline uppercase tracking-widest">
              View All Activity <ArrowRight size={14} />
            </button>
          </div>

          {/* Performance Summary */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h3 className="font-bold text-[#0F172A] text-[17px] mb-6">Performance</h3>
            <div className="h-40 w-full">
              {performanceData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={4} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No Data" description="Take a test to see your performance trend." />
              )}
            </div>
            <div className="mt-6 flex items-center justify-between">
              <div className="text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Avg Score</p>
                <p className="text-lg font-black text-[#0F172A]">{avgScore}</p>
              </div>
              <div className="w-px h-8 bg-gray-100"></div>
              <div className="text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Tests</p>
                <p className="text-lg font-black text-[#0F172A]">{totalTests}</p>
              </div>
            </div>
          </div>

          {/* TNPSC Alerts Widget */}
          <TNPSCAlertsWidget />
        </div>

      </div>
    </div>
  );
}
