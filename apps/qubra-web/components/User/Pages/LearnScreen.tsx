'use client';

import React, { useState, useEffect } from 'react';
import {
  ChevronRight, Plus, BookOpen, Check,
  ChevronLeft, LayoutGrid, GraduationCap,
  Clock, Book, BrainCircuit, FlaskConical, Flame,
  Calendar, Loader2, Sparkles
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';

import { useQuery } from '@tanstack/react-query';
import { useDashboard } from '@/features/dashboard/useDashboard';
import { academicService } from '@/features/academic/academicService';
import { fetchApi } from '@/lib/api';

function Globe2({ size, className }: { size?: number, className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />
    </svg>
  );
}

// ─── AI Study Plan Component ──────────────────────────────────────────────────

function AIStudyPlanTab() {
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  
  // Form state
  const [examName, setExamName] = useState('TNPSC Group 4');
  const [targetDate, setTargetDate] = useState('');
  const [dailyHours, setDailyHours] = useState('3');

  const loadPlan = async () => {
    setLoading(true);
    try {
      const data = await fetchApi('/api/ai/study-plan');
      setPlan(data);
    } catch {
      setPlan(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPlan(); }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      await fetchApi('/api/ai/study-plan', {
        method: 'POST',
        body: JSON.stringify({
          examName,
          targetDate: new Date(targetDate).toISOString(),
          dailyHours: parseInt(dailyHours)
        })
      });
      await loadPlan();
    } catch (e: any) {
      alert('Failed to generate plan: ' + e.message);
    } finally {
      setGenerating(false);
    }
  };

  const markComplete = async (taskId: string) => {
    if (!plan) return;
    try {
      await fetchApi('/api/ai/study-plan/complete', {
        method: 'POST',
        body: JSON.stringify({ taskId })
      });
      // Optimistic update
      setPlan({
        ...plan,
        tasks: plan.tasks.map((t: any) => 
          t.id === taskId ? { ...t, completed: true } : t
        )
      });
    } catch (e: any) {
      alert(e.message);
    }
  };

  if (loading) {
    return <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-blue-500" size={32} /></div>;
  }

  if (!plan) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Generate AI Study Plan</h3>
            <p className="text-sm text-gray-500">Let AI organize your schedule for optimal success.</p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Exam</label>
            <select value={examName} onChange={e => setExamName(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-purple-500 outline-none">
              <option value="TNPSC Group 4">TNPSC Group 4</option>
              <option value="TNPSC Group 2">TNPSC Group 2/2A</option>
              <option value="UPSC Civil Services">UPSC Civil Services</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Exam Date</label>
            <input type="date" required value={targetDate} onChange={e => setTargetDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-purple-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Daily Study Hours</label>
            <input type="number" required min="1" max="16" value={dailyHours} onChange={e => setDailyHours(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-purple-500 outline-none" />
          </div>
          <button type="submit" disabled={generating} className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl py-3 font-bold transition flex justify-center items-center gap-2">
            {generating ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
            {generating ? 'Generating your personalized plan...' : 'Generate Plan'}
          </button>
        </form>
      </div>
    );
  }

  // Render active plan
  const tasksByDay = plan.tasks.reduce((acc: any, task: any) => {
    const day = task.scheduledFor.split('T')[0];
    if (!acc[day]) acc[day] = [];
    acc[day].push(task);
    return acc;
  }, {});

  const days = Object.keys(tasksByDay).sort();

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold mb-1">AI Study Plan Active</h3>
            <p className="text-white/80 text-sm">Target: {plan.examName} ({new Date(plan.targetDate).toLocaleDateString()})</p>
          </div>
          <Sparkles className="text-white/30 w-12 h-12" />
        </div>
        <div className="mt-6 flex gap-4">
          <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/20">
            <p className="text-xs text-white/70 uppercase font-bold tracking-wider mb-0.5">Daily Goal</p>
            <p className="font-bold">{plan.dailyHours} hours</p>
          </div>
          <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/20">
            <p className="text-xs text-white/70 uppercase font-bold tracking-wider mb-0.5">Tasks</p>
            <p className="font-bold">{plan.tasks.filter((t: any) => t.completed).length} / {plan.tasks.length} Done</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {days.map((day) => {
          const isToday = new Date(day).toDateString() === new Date().toDateString();
          return (
            <div key={day} className={`bg-white border ${isToday ? 'border-purple-300 shadow-md' : 'border-gray-100'} rounded-2xl overflow-hidden`}>
              <div className={`px-4 py-3 border-b ${isToday ? 'bg-purple-50 border-purple-100' : 'bg-gray-50 border-gray-100'} flex items-center gap-3`}>
                <Calendar size={18} className={isToday ? 'text-purple-600' : 'text-gray-400'} />
                <h4 className={`font-bold ${isToday ? 'text-purple-900' : 'text-gray-700'}`}>
                  {isToday ? 'Today' : new Date(day).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </h4>
              </div>
              <div className="divide-y divide-gray-50">
                {tasksByDay[day].map((task: any) => (
                  <div key={task.id} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition">
                    <button 
                      onClick={() => !task.completed && markComplete(task.id)}
                      disabled={task.completed}
                      className={`w-6 h-6 rounded flex items-center justify-center shrink-0 border ${
                        task.completed 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : 'border-gray-300 hover:border-purple-500 text-transparent hover:text-purple-200'
                      }`}
                    >
                      <Check size={14} strokeWidth={3} />
                    </button>
                    <div className="flex-1">
                      <p className={`font-medium ${task.completed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{task.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{task.durationMins} mins · {task.topic}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


// ─── Main LearnScreen ─────────────────────────────────────────────────────────

export function LearnScreen() {
  const { data: dashboardData } = useDashboard();
  const [activeTab, setActiveTab] = useState(0);

  const avgAccuracy = dashboardData?.recentAttempts?.length 
    ? Math.round(dashboardData.recentAttempts.reduce((acc: any, curr: any) => acc + curr.accuracy, 0) / dashboardData.recentAttempts.length)
    : 0;

  const progressDataDynamic = [
    { name: 'Correct', value: avgAccuracy, color: '#10B981' },
    { name: 'Incorrect', value: 100 - avgAccuracy, color: '#EF4444' },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6">
      {/* Main Content */}
      <div className="flex-1 space-y-6">
        {/* Your Exam Focus */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-[#0F172A]">Your Exam Focus</h2>
            <button className="text-blue-600 text-sm font-bold hover:underline">Manage Exams</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-blue-600 border-2 rounded-2xl p-4 flex items-center gap-4 shadow-sm relative">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center border bg-emerald-50 border-emerald-100">
                <img src="/assets/Qubra-logo.png" className="w-8 h-8 object-contain" alt="TNPSC" />
              </div>
              <div>
                <h4 className="font-bold text-[#0F172A] text-sm">TNPSC Gr 4</h4>
                <p className="text-[#64748B] text-xs font-medium">Primary Focus</p>
              </div>
              <div className="absolute top-4 right-4">
                <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white">
                  <Check size={12} strokeWidth={3} />
                </div>
              </div>
            </div>
            <button className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-4 flex items-center justify-center gap-2 text-gray-400 font-bold text-sm hover:border-blue-300 hover:text-blue-500 transition-all">
              <Plus size={18} /> Add Exam
            </button>
          </div>
        </section>

        {/* Tabs */}
        <div className="border-b border-gray-100">
          <div className="flex gap-8">
            {['AI Study Plan', 'Subjects', 'My Courses'].map((tab, i) => (
              <button
                key={tab}
                onClick={() => setActiveTab(i)}
                className={`pb-4 text-sm font-bold transition-all relative ${activeTab === i ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {tab === 'AI Study Plan' && <Sparkles size={14} className="inline mr-1 -mt-0.5 text-purple-500" />}
                {tab}
                {activeTab === i && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"></div>}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-4">
          {activeTab === 0 && <AIStudyPlanTab />}
          
          {activeTab === 1 && (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-100 rounded-2xl">
              <Book size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="font-bold text-gray-700 text-lg">Subject Explorer</p>
              <p className="text-sm mt-1">Select a subject to begin learning.</p>
            </div>
          )}

          {activeTab === 2 && (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-100 rounded-2xl">
              <BookOpen size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="font-bold text-gray-700 text-lg">No courses purchased yet</p>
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
            <div className="flex-1 space-y-5">
              {progressDataDynamic.map((item) => (
                <div key={item.name} className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-[13px] text-gray-500 font-bold">{item.name}</span>
                  </div>
                  <span className="text-[13px] font-black text-[#0F172A]">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Study Streak */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Flame size={20} className="text-orange-500" />
            <h3 className="font-bold text-[#0F172A] text-[17px]">Study Streak</h3>
          </div>
          <p className="text-[#0F172A] font-bold text-sm mb-1">{dashboardData?.streak?.current_streak || 0} Days</p>
          <p className="text-[#64748B] text-xs font-medium mb-4">Keep it up! You're doing great.</p>
        </div>
      </div>
    </div>
  );
}
