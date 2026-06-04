'use client';

import React, { useState } from 'react';
import {
  ChevronRight, Plus, BookOpen, Check,
  ChevronLeft, Play, LayoutGrid, GraduationCap,
  Clock, Target, Book, BrainCircuit, Code, FlaskConical, Languages,
  Flame
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';

import { useQuery } from '@tanstack/react-query';
import { useDashboard } from '@/features/dashboard/useDashboard';
import { academicService } from '@/features/academic/academicService';

const subjects = [
  { name: 'General Studies', topics: '1250+ Topics', progress: 78, icon: <Book className="text-blue-600" />, bg: 'bg-blue-100' },
  { name: 'Aptitude', topics: '850+ Topics', progress: 64, icon: <BrainCircuit className="text-orange-600" />, bg: 'bg-orange-100' },
  { name: 'Indian Polity', topics: '620+ Topics', progress: 82, icon: <GraduationCap className="text-purple-600" />, bg: 'bg-purple-100' },
  { name: 'History', topics: '540+ Topics', progress: 70, icon: <Clock className="text-emerald-600" />, bg: 'bg-emerald-100' },
  { name: 'Geography', topics: '480+ Topics', progress: 68, icon: <Globe2 className="text-rose-600" />, bg: 'bg-rose-100' },
  { name: 'Economy', topics: '400+ Topics', progress: 66, icon: <FlaskConical className="text-cyan-600" />, bg: 'bg-cyan-100' },
  { name: 'Science & Technology', topics: '350+ Topics', progress: 60, icon: <FlaskConical className="text-amber-600" />, bg: 'bg-amber-100' },
];

function Globe2({ size, className }: { size?: number, className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size || 24}
      height={size || 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />
    </svg>
  );
}

import { useAuth } from '@/hooks/auth/useAuth';

export function LearnScreen() {
  const { user } = useAuth();
  const { data: dashboardData } = useDashboard();
  const [activeTab, setActiveTab] = useState(0);

  const weakTopics = dashboardData?.weakTopics || [];
  
  const selectedExamId = (user as any)?.targetExams?.[0]?.examId;
  const { data: graphData } = useQuery({
    queryKey: ['academicGraph', selectedExamId],
    queryFn: () => academicService.getAcademicGraph(selectedExamId),
    enabled: !!selectedExamId,
  });

  const subjectsDynamic = (graphData && (graphData as any)[0]?.subjects) ? (graphData as any)[0].subjects.map((subject: any, index: number) => {
    const colors = [
      { bg: 'bg-blue-100', icon: <Book className="text-blue-600" /> },
      { bg: 'bg-orange-100', icon: <BrainCircuit className="text-orange-600" /> },
      { bg: 'bg-purple-100', icon: <GraduationCap className="text-purple-600" /> },
    ];
    const theme = colors[index % colors.length];
    
    // Find average progress across topics for this subject
    const subjectTopics = subject.topics || [];
    let progress = 0;
    if (subjectTopics.length > 0 && weakTopics.length > 0) {
      const topicStats = subjectTopics.map((t: any) => weakTopics.find((wt: any) => wt.id === t.id));
      const validStats = topicStats.filter(Boolean);
      if (validStats.length > 0) {
        progress = Math.round(validStats.reduce((acc: number, curr: any) => acc + curr.accuracy, 0) / validStats.length);
      }
    }

    return {
      name: subject.name_en || subject.name_ta,
      topics: `${subjectTopics.length} Topics`,
      progress,
      icon: theme.icon,
      bg: theme.bg
    };
  }) : subjects; // Fallback to empty if no data in a real app, but for now we keep the subjects template if zero to not break UI

  // Derive progress
  const avgAccuracy = dashboardData?.recentAttempts?.length 
    ? Math.round(dashboardData.recentAttempts.reduce((acc, curr) => acc + curr.accuracy, 0) / dashboardData.recentAttempts.length)
    : 0;

  const progressDataDynamic = [
    { name: 'Correct', value: avgAccuracy, color: '#10B981' },
    { name: 'Incorrect', value: 100 - avgAccuracy, color: '#EF4444' },
  ];
  return (
    <div className="flex flex-col lg:flex-row gap-6">

      {/* Main Content */}
      <div className="flex-1 space-y-6">

        {/* Your Exam Focus */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-[#0F172A]">Your Exam Focus</h2>
            <button className="text-blue-600 text-sm font-bold hover:underline">Manage Exams</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(user as any)?.targetExams && (user as any).targetExams.length > 0 ? (
              (user as any).targetExams.map((exam: any, i: number) => (
                <div key={exam.id} className={`bg-white border ${i === 0 ? 'border-blue-600 border-2' : 'border-gray-100'} rounded-2xl p-4 flex items-center gap-4 shadow-sm relative`}>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${i === 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-gray-50 border-gray-100'}`}>
                    <img src="/assets/Qubra-logo.png" className={`w-8 h-8 object-contain ${i !== 0 && 'opacity-50 grayscale'}`} alt={exam.code} />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#0F172A] text-sm">{exam.code}</h4>
                    <p className="text-[#64748B] text-xs font-medium">{i === 0 ? 'Primary Focus' : 'Secondary Focus'}</p>
                  </div>
                  {i === 0 && (
                    <div className="absolute top-4 right-4">
                      <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white">
                        <Check size={12} strokeWidth={3} />
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-2 bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100">
                  <Book size={24} className="text-gray-400" />
                </div>
                <div>
                  <h4 className="font-bold text-[#0F172A] text-sm">No Exams Selected</h4>
                  <p className="text-[#64748B] text-xs font-medium">Add an exam to focus your learning.</p>
                </div>
              </div>
            )}

            <button className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-4 flex items-center justify-center gap-2 text-gray-400 font-bold text-sm hover:border-blue-300 hover:text-blue-500 transition-all">
              <Plus size={18} /> Add Exam
            </button>
          </div>
        </section>

        {/* Tabs */}
        <div className="border-b border-gray-100">
          <div className="flex gap-8">
            {['Subjects', 'My Courses', 'Saved Topics', 'Notes'].map((tab, i) => (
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

        {/* Tab Content */}
        <div className="space-y-4">
          {activeTab === 0 && subjectsDynamic.map((subject: any, i: number) => (
            <div key={i} className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-6 hover:shadow-md transition-shadow cursor-pointer group">
              <div className={`w-12 h-12 rounded-xl ${subject.bg} flex items-center justify-center`}>
                {subject.icon}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-[#0F172A] text-[15px] mb-0.5">{subject.name}</h4>
                <p className="text-[#64748B] text-xs font-medium">{subject.topics}</p>
              </div>
              <div className="flex items-center gap-6 w-1/3">
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: `${subject.progress}%` }}></div>
                </div>
                <span className="text-[#0F172A] text-sm font-bold w-10">{subject.progress}%</span>
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-500 transition-colors" />
            </div>
          ))}

          {activeTab === 1 && (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-100 rounded-2xl">
              <Book size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="font-bold text-gray-700 text-lg">No courses purchased yet</p>
              <p className="text-sm mt-1">Explore our premium plans to unlock full courses.</p>
            </div>
          )}
          
          {activeTab === 2 && (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-100 rounded-2xl">
              <BookOpen size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="font-bold text-gray-700 text-lg">No saved topics</p>
              <p className="text-sm mt-1">Topics you save for later will appear here.</p>
            </div>
          )}

          {activeTab === 3 && (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-100 rounded-2xl">
              <LayoutGrid size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="font-bold text-gray-700 text-lg">No notes available</p>
              <p className="text-sm mt-1">Create notes during your study sessions.</p>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Content */}
      <div className="w-full lg:w-[440px] space-y-6">

        {/* Learning Progress */}
        <div className="bg-white rounded-xl p-8 border border-gray-100 shadow-sm">
          <h3 className="font-black text-[#0F172A] text-[18px] mb-8">Learning Progress</h3>

          <div className="flex items-center gap-8 mb-8">
            {/* Chart Column */}
            <div className="relative w-40 h-40 shrink-0">
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                <div className="flex items-baseline gap-0.5">
                  <span className="text-3xl font-black text-[#0F172A]">{avgAccuracy}</span>
                  <span className="text-sm font-black text-[#0F172A]">%</span>
                </div>
                <span className="text-[10px] text-[#64748B] font-bold uppercase tracking-tight mt-0.5">Avg Accuracy</span>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={progressDataDynamic}
                    innerRadius={70}
                    outerRadius={80}
                    paddingAngle={0}
                    dataKey="value"
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {progressDataDynamic.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend Column */}
            <div className="flex-1 space-y-5">
              {progressDataDynamic.map((item) => (
                <div key={item.name} className="flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center shrink-0`}>
                      <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: item.color }}></div>
                    </div>
                    <span className="text-[13px] text-gray-500 font-bold">{item.name}</span>
                  </div>
                  <span className="text-[13px] font-black text-[#0F172A]">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 bg-[#F8FAFC] rounded-2xl flex justify-between items-center">
            <span className="text-[13px] text-[#64748B] font-bold">Total Tests Taken</span>
            <span className="text-[15px] font-black text-[#0F172A]">{dashboardData?.overallStats?.totalTests || 0}</span>
          </div>
        </div>

        {/* Continue Learning */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-[#0F172A] text-[17px] mb-4">Continue Learning</h3>
          <div className="flex gap-4 items-center mb-4">
            <div className="bg-white border border-gray-100 rounded-2xl p-5 flex gap-6 hover:shadow-md transition-shadow group cursor-pointer">
              <img
                src={'/assets/pdf.png'}
                className="w-10 h-10 object-contain"
                alt="PDF"
              />

            </div>
            <div className="flex-1">
              <h4 className="font-bold text-[#0F172A] text-sm">Fundamental Rights</h4>
              <p className="text-[#64748B] text-xs">Indian Polity</p>
            </div>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: '65%' }}></div>
            </div>
            <span className="text-xs font-bold text-[#0F172A]">65%</span>
          </div>
          <button className="w-full py-2.5 rounded-xl border border-blue-100 text-blue-600 text-sm font-bold hover:bg-blue-50 transition-all">
            Continue
          </button>
        </div>

        {/* Study Streak */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Flame size={20} className="text-orange-500" />
            <h3 className="font-bold text-[#0F172A] text-[17px]">Study Streak</h3>
          </div>
          <p className="text-[#0F172A] font-bold text-sm mb-1">{dashboardData?.streak?.current_streak || 0} Days</p>
          <p className="text-[#64748B] text-xs font-medium mb-4">
            {(dashboardData?.streak?.current_streak || 0) > 0 ? "Keep it up! You're doing great." : "Start learning to build a streak!"}
          </p>

          <div className="flex justify-between items-center">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => (
              <div key={day} className="flex flex-col items-center gap-1.5">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shadow-sm ${(dashboardData?.streak?.current_streak || 0) > 0 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                  {(dashboardData?.streak?.current_streak || 0) > 0 ? <Check size={14} strokeWidth={3} /> : <span className="text-xs font-bold">-</span>}
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">{day}</span>
              </div>
            ))}
            {['Sat', 'Sun'].map((day, i) => (
              <div key={day} className="flex flex-col items-center gap-1.5 opacity-40">
                <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                  -
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">{day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Study Calendar */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-[#0F172A] text-[17px]">Study Calendar</h3>
            <div className="flex gap-2">
              <button className="p-1 text-gray-400 hover:text-gray-600"><ChevronLeft size={16} /></button>
              <button className="p-1 text-gray-400 hover:text-gray-600"><ChevronRight size={16} /></button>
            </div>
          </div>

          <p className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-widest">
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>

          <div className="grid grid-cols-7 gap-y-4 text-center">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
              <span key={day} className="text-[10px] font-bold text-gray-300 uppercase">{day}</span>
            ))}
            {(() => {
              const date = new Date();
              const year = date.getFullYear();
              const month = date.getMonth();
              const today = date.getDate();
              
              const firstDay = new Date(year, month, 1).getDay(); // 0 is Sunday
              const offset = firstDay === 0 ? 6 : firstDay - 1; // Start week on Monday
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const daysInPrevMonth = new Date(year, month, 0).getDate();
              
              const calendarDays = [];
              for (let i = offset - 1; i >= 0; i--) {
                calendarDays.push({ date: daysInPrevMonth - i, isCurrentMonth: false });
              }
              for (let i = 1; i <= daysInMonth; i++) {
                calendarDays.push({ date: i, isCurrentMonth: true });
              }
              const remainingCells = 42 - calendarDays.length;
              for (let i = 1; i <= remainingCells; i++) {
                calendarDays.push({ date: i, isCurrentMonth: false });
              }
              
              return calendarDays.map((cDay, i) => {
                const isToday = cDay.date === today && cDay.isCurrentMonth;
                const isStreak = false; // Wire to streak dates if available

                return (
                  <div key={i} className="flex items-center justify-center relative">
                    <span className={`text-[11px] font-bold ${!cDay.isCurrentMonth ? 'text-gray-100' : isToday ? 'text-white' : isStreak ? 'text-emerald-500' : 'text-gray-400'}`}>
                      {cDay.date}
                    </span>
                    {isToday && (
                      <div className="absolute inset-0 -m-1 bg-blue-600 rounded-lg -z-10 shadow-sm"></div>
                    )}
                    {isStreak && !isToday && (
                      <div className="absolute bottom-0 w-1 h-1 bg-emerald-500 rounded-full translate-y-2"></div>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        </div>

      </div>
    </div>
  );
}
