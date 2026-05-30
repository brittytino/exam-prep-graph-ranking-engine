import React, { useState, useEffect } from 'react';
import { Brain, Sparkles, Target, Zap, AlertTriangle, Lightbulb } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

export function AiInsightsTab() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-96">
        <div className="flex flex-col items-center">
          <Brain className="w-12 h-12 text-blue-500 animate-pulse mb-4" />
          <p className="text-sm font-bold text-gray-500">Ranko AI is analyzing your performance...</p>
        </div>
      </div>
    );
  }

  const masteryData = [
    { subject: 'History', A: 85, fullMark: 100 },
    { subject: 'Polity', A: 65, fullMark: 100 },
    { subject: 'Geography', A: 90, fullMark: 100 },
    { subject: 'Economics', A: 45, fullMark: 100 },
    { subject: 'Science', A: 75, fullMark: 100 },
    { subject: 'Current Affairs', A: 60, fullMark: 100 },
  ];

  return (
    <div className="space-y-6">
      
      {/* AI Summary Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-blue-900/20 border border-blue-700/50">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="w-20 h-20 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
            <Sparkles className="w-10 h-10 text-blue-300" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center gap-2 justify-center md:justify-start mb-2">
              <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest text-blue-100 backdrop-blur-md border border-white/10 shadow-sm">
                Ranko Intelligence
              </span>
            </div>
            <h2 className="text-2xl font-bold mb-2 tracking-tight">Your learning trajectory is positive!</h2>
            <p className="text-blue-100/80 font-medium leading-relaxed max-w-2xl text-sm">
              Based on your recent tests, you have a strong grasp of <strong>Geography</strong> and <strong>History</strong>. However, your performance in <strong>Economics</strong> needs immediate attention to boost your overall ranking.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Subject Mastery Radar */}
        <div className="xl:col-span-1 bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm flex flex-col items-center">
          <h3 className="font-bold text-gray-900 text-lg mb-2 self-start flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-500" /> Subject Mastery
          </h3>
          <p className="text-xs font-medium text-gray-500 self-start mb-8">AI analysis of your competency across subjects</p>
          
          <div className="w-full h-64 md:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={masteryData}>
                <PolarGrid stroke="#f1f5f9" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                <Radar
                  name="Mastery"
                  dataKey="A"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  fill="#8b5cf6"
                  fillOpacity={0.2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Actionable Recommendations */}
        <div className="xl:col-span-2 bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 text-lg mb-2 flex items-center gap-2">
            <Zap className="w-5 h-5 text-orange-500" /> Action Plan
          </h3>
          <p className="text-xs font-medium text-gray-500 mb-8">Personalized study recommendations to maximize your score</p>

          <div className="space-y-4">
            
            {/* Critical Issue */}
            <div className="p-5 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-4">
              <div className="p-2 bg-red-100 rounded-xl text-red-600 shrink-0 mt-1">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Critical Priority</span>
                </div>
                <h4 className="font-bold text-gray-900 mb-1">Revise "Five Year Plans" in Economics</h4>
                <p className="text-sm font-medium text-gray-600 mb-3">You've consistently missed questions on this topic in the last 3 tests. This is a high-weightage area in the exam.</p>
                <div className="flex gap-3">
                  <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors shadow-sm shadow-red-200">Take Topic Test</button>
                  <button className="px-4 py-2 bg-white border border-red-200 hover:bg-red-50 text-red-700 text-xs font-bold rounded-lg transition-colors">Read Material</button>
                </div>
              </div>
            </div>

            {/* Improvement Opportunity */}
            <div className="p-5 rounded-2xl bg-orange-50 border border-orange-100 flex items-start gap-4">
              <div className="p-2 bg-orange-100 rounded-xl text-orange-600 shrink-0 mt-1">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Opportunity</span>
                </div>
                <h4 className="font-bold text-gray-900 mb-1">Improve speed in Polity Section</h4>
                <p className="text-sm font-medium text-gray-600 mb-3">Your accuracy in Polity is good (78%), but you take 1.5x longer than average. Practice time-bound quizzes.</p>
                <button className="px-4 py-2 bg-white border border-orange-200 hover:bg-orange-100 text-orange-700 text-xs font-bold rounded-lg transition-colors shadow-sm">Start Timed Practice</button>
              </div>
            </div>

            {/* Strength */}
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-start gap-4">
              <div className="p-2 bg-emerald-100 rounded-xl text-emerald-600 shrink-0 mt-1">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Strength to Maintain</span>
                </div>
                <h4 className="font-bold text-gray-900 mb-1">Excellent retention in Geography</h4>
                <p className="text-sm font-medium text-gray-600 mb-3">You are in the top 10% for Geography accuracy. Add these topics to spaced repetition to maintain your edge.</p>
                <button className="px-4 py-2 bg-white border border-emerald-200 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg transition-colors shadow-sm">Add to Revision Center</button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
