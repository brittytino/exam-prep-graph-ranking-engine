'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Target, TrendingUp, FileText, Flame,
  ChevronDown, Info, ArrowRight, Sparkles,
  BookOpen, Globe2, GraduationCap,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';
import { useDashboard } from '@/features/dashboard/useDashboard';
import { DistrictIntelligence } from '@/components/progress/DistrictIntelligence';

const periodLabels = ['7 Days', '30 Days', 'All Time'] as const;

type AttemptRow = {
  id: string;
  score: number;
  max_score: number;
  accuracy: number;
  created_at: string | Date;
};

type WeakTopicRow = {
  id: string;
  name_ta: string;
  name_en: string | null;
  accuracy: number;
  attempt_count: number;
};

function formatShortDate(value: string | Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value));
}

function formatDateKey(value: Date) {
  return value.toISOString().slice(0, 10);
}

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function buildActivityGrid(attempts: AttemptRow[]) {
  const attemptCounts = new Map<string, number>();

  attempts.forEach((attempt) => {
    const dayKey = formatDateKey(new Date(attempt.created_at));
    attemptCounts.set(dayKey, (attemptCounts.get(dayKey) ?? 0) + 1);
  });

  const today = new Date();
  return Array.from({ length: 84 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (83 - index));
    const dayKey = formatDateKey(date);
    const count = attemptCounts.get(dayKey) ?? 0;

    let color = 'bg-gray-50';
    if (count === 1) color = 'bg-emerald-100';
    if (count === 2) color = 'bg-emerald-300';
    if (count >= 3) color = 'bg-emerald-500';

    return { key: dayKey, color };
  });
}

function buildJourneyData(attempts: AttemptRow[]) {
  return attempts.slice().reverse().slice(-8).map((attempt) => ({
    name: formatShortDate(attempt.created_at),
    score: clampPercent((Number(attempt.score) / Math.max(Number(attempt.max_score) || 1, 1)) * 100),
    accuracy: clampPercent(Number(attempt.accuracy)),
  }));
}

function buildImprovementData(attempts: AttemptRow[]) {
  return attempts.slice().reverse().slice(-5).map((attempt, index) => ({
    name: `Test ${index + 1}`,
    score: clampPercent((Number(attempt.score) / Math.max(Number(attempt.max_score) || 1, 1)) * 100),
    accuracy: clampPercent(Number(attempt.accuracy)),
    date: formatShortDate(attempt.created_at),
  }));
}

export function MyProgressScreen() {
  const router = useRouter();
  const [activePeriod, setActivePeriod] = useState(1);
  const [selectedExamId, setSelectedExamId] = useState<string | undefined>(undefined);

  const { data, isLoading } = useDashboard(selectedExamId);

  const targetExams = data?.targetExams ?? [];
  const recentAttempts = data?.recentAttempts ?? [];
  const weakTopics = data?.weakTopics ?? [];
  const overallStats = data?.overallStats;
  const streak = data?.streak;
  const conceptOfDay = data?.conceptOfDay;
  const dailySession = data?.dailySession;

  useEffect(() => {
    if (!targetExams.length) return;
    if (!selectedExamId || !targetExams.some((exam) => exam.id === selectedExamId)) {
      setSelectedExamId(targetExams[0].id);
    }
  }, [selectedExamId, targetExams]);

  const periodAttempts = useMemo(() => {
    if (activePeriod === 2) return recentAttempts;
    const now = new Date();
    const daysBack = activePeriod === 0 ? 7 : 30;
    const cutoff = now.getTime() - daysBack * 24 * 60 * 60 * 1000;
    return recentAttempts.filter((attempt) => new Date(attempt.created_at).getTime() >= cutoff);
  }, [activePeriod, recentAttempts]);

  const journeyData = useMemo(() => buildJourneyData(periodAttempts as AttemptRow[]), [periodAttempts]);
  const improvementData = useMemo(() => buildImprovementData(periodAttempts as AttemptRow[]), [periodAttempts]);
  const activityGrid = useMemo(() => buildActivityGrid(recentAttempts as AttemptRow[]), [recentAttempts]);

  const currentStreak = Number(streak?.current_streak ?? 0);
  const bestStreak = Number(streak?.best_streak ?? 0);
  const totalTests = Number(overallStats?.totalTests ?? recentAttempts.length);
  const avgAccuracy = Number(overallStats?.avgAccuracy ?? 0);
  const currentExam = targetExams.find((exam) => exam.id === selectedExamId) ?? targetExams[0];
  const weakestTopic = weakTopics[0] as WeakTopicRow | undefined;
  const conceptTitle = conceptOfDay?.title_en || conceptOfDay?.title_ta || weakestTopic?.name_en || weakestTopic?.name_ta || 'Keep building consistency';
  const conceptSubtitle = conceptOfDay?.subject_en || conceptOfDay?.subject_ta || 'Based on your latest performance';

  const subjectMastery = weakTopics.slice(0, 5).map((topic, index) => {
    const accuracy = clampPercent(Number(topic.accuracy));
    const status = accuracy >= 75 ? 'Strong' : accuracy >= 55 ? 'Improving' : 'Weak';
    const palette = [
      { icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50', statusColor: 'text-emerald-500 bg-emerald-50' },
      { icon: Target, color: 'text-orange-600', bg: 'bg-orange-50', statusColor: 'text-orange-500 bg-orange-50' },
      { icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50', statusColor: 'text-emerald-500 bg-emerald-50' },
      { icon: FileText, color: 'text-emerald-600', bg: 'bg-emerald-50', statusColor: 'text-orange-500 bg-orange-50' },
      { icon: Globe2, color: 'text-rose-600', bg: 'bg-rose-50', statusColor: 'text-rose-500 bg-rose-50' },
    ];
    const theme = palette[index % palette.length];
    return {
      name: topic.name_en || topic.name_ta,
      score: accuracy,
      accuracy: `${accuracy}%`,
      attempts: String(topic.attempt_count),
      status,
      statusColor: theme.statusColor,
      icon: theme.icon,
      color: theme.color,
      bg: theme.bg,
    };
  });

  if (isLoading && !data) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center text-gray-500">
        Loading progress...
      </div>
    );
  }

  if (data?.onboardingRequired) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center text-gray-500">
        Complete onboarding to view progress analytics.
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-center mb-2">
          <div className="flex bg-white rounded-xl p-1 border border-gray-100">
            {periodLabels.map((period, index) => (
              <button
                key={period}
                onClick={() => setActivePeriod(index)}
                className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${activePeriod === index ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {period}
              </button>
            ))}
          </div>
          <div className="relative min-w-[180px]">
            <select
              className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-xs font-bold text-[#0F172A] appearance-none outline-none shadow-sm"
              value={selectedExamId ?? ''}
              onChange={(event) => setSelectedExamId(event.target.value || undefined)}
            >
              {targetExams.length > 0 ? (
                targetExams.map((exam) => (
                  <option key={exam.id} value={exam.id}>
                    {exam.nameEn || exam.nameTa}
                  </option>
                ))
              ) : (
                <option value="">No exams available</option>
              )}
            </select>
            <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Accuracy', value: `${avgAccuracy}%`, trend: totalTests > 0 ? `↑ ${avgAccuracy}%` : '—', sub: currentExam ? `from ${currentExam.nameEn || currentExam.nameTa}` : 'from selected exam', icon: <Target className="w-5 h-5" />, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-500' },
            { label: 'Rank Trend', value: 'N/A', trend: '—', sub: 'leaderboard not loaded here', icon: <TrendingUp className="w-5 h-5" />, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-500' },
            { label: 'Tests Completed', value: totalTests.toString(), trend: totalTests > 0 ? `↑ ${totalTests}` : '—', sub: 'all recent attempts', icon: <FileText className="w-5 h-5" />, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-500' },
            { label: 'Study Consistency', value: `${currentStreak > 0 ? Math.min(100, currentStreak * 12) : 0}%`, trend: currentStreak > 0 ? `↑ ${currentStreak}` : '—', sub: bestStreak > 0 ? `Best streak ${bestStreak} days` : 'Build a streak to unlock this', icon: <Flame className="w-5 h-5" />, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-500' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative overflow-hidden">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-[#64748B] text-[11px] font-bold uppercase tracking-tight">{stat.label}</p>
                  <div className="flex items-baseline gap-2">
                    <h4 className="text-xl font-black text-[#0F172A]">{stat.value}</h4>
                    <span className="text-emerald-500 text-[10px] font-bold">{stat.trend}</span>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-gray-400 font-bold mb-3">{stat.sub}</p>
              <div className={`absolute bottom-0 left-0 right-0 h-1 border-b-2 ${stat.border}`}></div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <h3 className="font-black text-[#0F172A] text-lg">Performance Journey</h3>
              <Info size={14} className="text-gray-300" />
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                  <span className="text-[11px] font-bold text-gray-400">Average Score (%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-[11px] font-bold text-gray-400">Accuracy (%)</span>
                </div>
              </div>
              <div className="relative">
                <select className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-[10px] font-bold text-gray-600 appearance-none pr-8">
                  <option>Daily</option>
                </select>
                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={journeyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => `${val}%`} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', fontSize: '12px', marginBottom: '4px' }}
                />
                <Line type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={3} dot={{ r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="accuracy" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-black text-[#0F172A] text-lg">Subject Mastery</h3>
            <button onClick={() => router.push('/user/learn')} className="text-blue-600 text-[11px] font-black uppercase tracking-tight hover:underline">View All</button>
          </div>
          {subjectMastery.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
              {subjectMastery.map((subject, i) => {
                const SubjectIcon = subject.icon;
                return (
                  <div key={`${subject.name}-${i}`} className="bg-white rounded-2xl p-5 border border-gray-100 flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-xl ${subject.bg} ${subject.color} flex items-center justify-center mb-3`}>
                      <SubjectIcon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold text-[#64748B] mb-2 text-center">{subject.name}</span>
                    <h4 className="text-2xl font-black text-[#0F172A] mb-3">{subject.score}%</h4>
                    <div className="w-full space-y-1.5 mb-4">
                      <div className="flex justify-between text-[9px] font-bold uppercase text-gray-400">
                        <span>Accuracy</span>
                        <span className="text-gray-700">{subject.accuracy}</span>
                      </div>
                      <div className="flex justify-between text-[9px] font-bold uppercase text-gray-400">
                        <span>Attempts</span>
                        <span className="text-gray-700">{subject.attempts}</span>
                      </div>
                    </div>
                    <div className={`w-full py-1.5 rounded-lg text-center text-[10px] font-black uppercase tracking-tight ${subject.statusColor} flex items-center justify-center gap-1`}>
                      {subject.status} <TrendingUp size={10} className={subject.status === 'Weak' ? 'rotate-180' : ''} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center text-sm text-gray-500 border border-dashed border-gray-200 rounded-2xl py-10">
              Take more tests to build subject mastery insights.
            </div>
          )}
        </div>

        <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div className="space-y-1">
              <h3 className="font-black text-[#0F172A] text-lg">Improvement Tracker</h3>
              <p className="text-[11px] text-gray-400 font-bold">Your performance in last 5 tests</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                  <span className="text-[11px] font-bold text-gray-400">Score (%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-[11px] font-bold text-gray-400">Accuracy (%)</span>
                </div>
              </div>
              <button onClick={() => router.push('/user/tests')} className="text-blue-600 text-[11px] font-black uppercase tracking-tight hover:underline">View All Tests</button>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={improvementData} barGap={12}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={false} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => `${val}%`} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="score" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={24} label={{ position: 'top', fill: '#0F172A', fontSize: 10, fontWeight: 'bold', formatter: (val: any) => `${val}%` }} />
                <Bar dataKey="accuracy" fill="#10B981" radius={[4, 4, 0, 0]} barSize={24} label={{ position: 'top', fill: '#0F172A', fontSize: 10, fontWeight: 'bold', formatter: (val: any) => `${val}%` }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between mt-4 px-4">
            {improvementData.length > 0 ? improvementData.map((item, i) => (
              <div key={i} className="text-center">
                <p className="text-[10px] font-black text-[#0F172A] mb-1">{item.name}</p>
                <p className="text-[9px] font-bold text-gray-400">{item.date}</p>
              </div>
            )) : (
              <p className="text-sm text-gray-500">Complete a few tests to see your improvement trend.</p>
            )}
          </div>
        </div>

        <DistrictIntelligence currentScore={Number(overallStats?.avgAccuracy || 140) + 60} />
      </div>

      <div className="w-full lg:w-[380px] space-y-6">
        <div className="bg-white rounded-[24px] p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-black text-[#0F172A] text-[16px]">Weak Topics</h3>
            <button onClick={() => router.push('/user/learn')} className="text-blue-600 text-[10px] font-black uppercase tracking-tight hover:underline">View All</button>
          </div>
          <p className="text-[11px] text-[#64748B] font-bold mb-6">Focus on these topics to improve your score</p>

          <div className="space-y-5 mb-8">
            {weakTopics.length > 0 ? weakTopics.slice(0, 5).map((topic, index) => (
              <div key={topic.id}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[11px] font-bold text-[#0F172A]">{topic.name_en || topic.name_ta}</span>
                  <span className="text-[10px] font-black text-gray-400">{clampPercent(Number(topic.accuracy))}%</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${index % 3 === 0 ? 'bg-rose-500' : index % 3 === 1 ? 'bg-orange-500' : 'bg-emerald-500'} rounded-full`} style={{ width: `${clampPercent(Number(topic.accuracy))}%` }}></div>
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-500 italic">Take more tests to see weak topics.</p>
            )}
          </div>

          <button onClick={() => router.push('/user/tests')} className="w-full py-4 bg-blue-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
            Practice Now <ArrowRight size={14} />
          </button>
        </div>

        <div className="bg-white rounded-[24px] p-6 border border-gray-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-2 mb-4 text-blue-600">
            <Sparkles size={16} />
            <h3 className="font-black text-[14px]">AI Recommendation</h3>
          </div>
          <p className="text-[11px] text-gray-500 font-bold mb-6">
            Based on your performance <br />
            <span className="text-[#0F172A]">{weakestTopic ? `You are weaker in ${weakestTopic.name_en || weakestTopic.name_ta}.` : 'No weak topic data yet.'}</span> <br />
            We recommend this test to improve.
          </p>

          <div className="bg-gray-50/50 border border-gray-100 rounded-2xl p-4 flex items-center gap-4 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm text-blue-600 border border-blue-100">
              <FileText size={20} />
            </div>
            <div className="flex-1">
              <h4 className="text-[11px] font-black text-[#0F172A]">{conceptTitle}</h4>
              <p className="text-[9px] font-bold text-gray-400 mt-0.5 uppercase tracking-tighter">{conceptSubtitle}</p>
            </div>
            <button onClick={() => router.push('/user/tests')} className="bg-white border border-gray-100 px-3 py-1.5 rounded-lg text-[10px] font-black text-blue-600 hover:bg-blue-50 transition-all">
              Start Test
            </button>
          </div>

          <Sparkles size={20} className="absolute top-4 right-4 text-blue-100" />
          <Sparkles size={14} className="absolute bottom-12 right-12 text-blue-50" />
        </div>

        <div className="bg-white rounded-[24px] p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <h3 className="font-black text-[#0F172A] text-[16px]">Study Consistency</h3>
              <Info size={12} className="text-gray-300" />
            </div>
            <button onClick={() => router.push('/user/analytics')} className="text-blue-600 text-[10px] font-black uppercase tracking-tight hover:underline">View Calendar</button>
          </div>
          <p className="text-[11px] text-[#64748B] font-bold mb-6">Your study activity</p>

          <div className="flex items-start gap-4 mb-6">
            <div className="flex flex-col gap-1.5 pt-4">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <span key={day} className="text-[8px] font-bold text-gray-400 uppercase leading-none h-2.5 flex items-center">{day}</span>
              ))}
            </div>
            <div className="flex-1">
              <div className="flex justify-between mb-2">
                <span className="text-[9px] font-black text-gray-400 uppercase">Past 12 Weeks</span>
                <span className="text-[9px] font-black text-gray-400 uppercase">Current</span>
              </div>
              <div className="grid grid-cols-12 gap-1.5">
                {activityGrid.map((cell) => (
                  <div key={cell.key} className={`w-2.5 h-2.5 rounded-[2px] ${cell.color}`}></div>
                ))}
              </div>
              <div className="flex items-center gap-1.5 mt-4">
                <span className="text-[8px] font-bold text-gray-400 uppercase">Less</span>
                <div className="flex gap-1">
                  <div className="w-2.5 h-2.5 bg-gray-50 rounded-[2px]"></div>
                  <div className="w-2.5 h-2.5 bg-emerald-100 rounded-[2px]"></div>
                  <div className="w-2.5 h-2.5 bg-emerald-300 rounded-[2px]"></div>
                  <div className="w-2.5 h-2.5 bg-emerald-500 rounded-[2px]"></div>
                </div>
                <span className="text-[8px] font-bold text-gray-400 uppercase">More</span>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <div className="text-center">
                <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter mb-1">Longest Streak</p>
                <p className="text-[18px] font-black text-[#0F172A] leading-none">{bestStreak}</p>
                <p className="text-[8px] font-bold text-gray-400 uppercase">Days</p>
              </div>
              <div className="text-center">
                <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter mb-1">Current Streak</p>
                <p className="text-[18px] font-black text-[#0F172A] leading-none text-orange-500">{currentStreak}</p>
                <p className="text-[8px] font-bold text-gray-400 uppercase">Days</p>
              </div>
            </div>
          </div>
          <div className="text-[10px] font-bold text-gray-400">Last synced from {dailySession?.test_session_id ? 'today\'s daily session' : 'your recent attempts'}.</div>
        </div>
      </div>
    </div>
  );
}
