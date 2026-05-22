"use client";

import React from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Download, Calendar, ChevronDown, TrendingUp, Users, 
  FileText, CheckCircle, BarChart3, Trophy, ChevronRight,
  Zap, AlertCircle, TrendingDown, Clock, Search,Plus
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
  Legend
} from 'recharts';

import { useAdminAnalytics } from '@/features/admin/useAdminAnalytics';

export function AdminAnalytics() {
  const { data, isLoading } = useAdminAnalytics();

  const attemptsData = data?.attemptsData || [];
  const scoreDistributionData = data?.scoreDistributionData || [];
  const engagementData = data?.engagementData || [];
  const categories = data?.categories || [];
  const topTests = data?.topTests || [];
  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Analytics Overview" breadcrumbs={['Dashboard', 'Analytics', 'Overview']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Analytics Overview</h2>
            <p className="text-gray-500 font-medium">Track performance and insights across all tests and users.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Calendar className="w-4 h-4 text-gray-400" />
                May 12 - Jun 11, 2024
                <ChevronDown className="w-4 h-4 text-gray-400" />
             </button>
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                Compare: Last 30 Days
                <ChevronDown className="w-4 h-4 text-gray-400" />
             </button>
             <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-200">
                <Download className="w-4 h-4" />
                Export
             </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-6 gap-6 mb-8">
          <MetricCard title="Total Tests" value={data?.totalTests || 0} trend="+0%" icon={<FileText className="text-purple-600" />} color="bg-purple-50" />
          <MetricCard title="Total Users" value={data?.totalUsers || 0} trend="+0%" icon={<Users className="text-blue-600" />} color="bg-blue-50" />
          <MetricCard title="Total Attempts" value={data?.totalAttempts || 0} trend="+0%" icon={<Zap className="text-orange-600" />} color="bg-orange-50" />
          <MetricCard title="Average Score" value={`${data?.averageScore || 0}%`} trend="+0%" icon={<CheckCircle className="text-green-600" />} color="bg-green-50" />
          <MetricCard title="Completion Rate" value={`${data?.completionRate || 0}%`} trend="+0%" icon={<BarChart3 className="text-purple-600" />} color="bg-purple-50" />
          <MetricCard title="Top Score" value={`${data?.topScore || 0}%`} sub="Highest Achieved" icon={<Trophy className="text-orange-600" />} color="bg-orange-50" />
        </div>

        <div className="flex gap-8">
           <div className="flex-1 min-w-0 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                 {/* Attempts Over Time */}
                 <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                       <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Attempts Over Time</h3>
                       <select className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border-none focus:ring-0">
                          <option>Daily</option>
                       </select>
                    </div>
                    <div className="h-64 w-full">
                       <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={[...attemptsData]}>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                             <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} />
                             <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }}
                             />
                             <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                             <Line type="monotone" dataKey="attempts" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                             <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                             <Line type="monotone" dataKey="progress" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                             <Line type="monotone" dataKey="failed" stroke="#F43F5E" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                          </LineChart>
                       </ResponsiveContainer>
                    </div>
                 </div>

                 {/* Performance by Category */}
                 <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                       <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Performance by Category</h3>
                       <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All</button>
                    </div>
                    <div className="space-y-4">
                       <div className="grid grid-cols-6 text-[9px] font-black text-gray-400 uppercase tracking-widest pb-2 border-b border-gray-50">
                          <span className="col-span-3">Category</span>
                          <span className="text-center">Average Score</span>
                          <span className="text-right col-span-2 pr-4">Attempts</span>
                       </div>
                       <div className="space-y-4 max-h-[220px] overflow-y-auto custom-scrollbar pr-2">
                          {categories.map((cat, i) => (
                             <div key={i} className="grid grid-cols-6 items-center group">
                                <div className="col-span-3 flex items-center gap-2">
                                   <div className={`p-1 rounded bg-gray-100 text-gray-400 group-hover:text-blue-500 group-hover:bg-blue-50 transition-colors`}><FileText size={10} /></div>
                                   <span className="text-[11px] font-bold text-gray-700 truncate">{cat.name}</span>
                                </div>
                                <div className="flex flex-col items-center">
                                   <span className="text-[10px] font-black text-gray-900">{cat.score}</span>
                                   <div className="w-12 h-1 bg-gray-50 rounded-full mt-1 overflow-hidden">
                                      <div className={`h-full ${cat.color}`} style={{ width: cat.score }} />
                                   </div>
                                </div>
                                <span className="text-[11px] font-black text-gray-400 text-right col-span-2 pr-4">{cat.attempts}</span>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                 {/* Score Distribution */}
                 <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                       <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Score Distribution</h3>
                       <select className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border-none focus:ring-0">
                          <option>All Tests</option>
                       </select>
                    </div>
                    <div className="h-64 w-full">
                       <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={[...scoreDistributionData]}>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                             <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} />
                             <Tooltip 
                                cursor={{ fill: '#F8FAFC' }}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }}
                             />
                             <Bar dataKey="value" fill="#6366F1" radius={[6, 6, 0, 0]} barSize={40}>
                                {scoreDistributionData.map((entry, index) => (
                                   <Cell key={`cell-${index}`} fill={index === 4 ? '#6366F1' : '#A5B4FC'} />
                                ))}
                             </Bar>
                          </BarChart>
                       </ResponsiveContainer>
                    </div>
                 </div>

                 {/* Top Performing Tests */}
                 <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                       <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Top Performing Tests</h3>
                       <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All</button>
                    </div>
                    <div className="space-y-4">
                       <div className="grid grid-cols-12 text-[9px] font-black text-gray-400 uppercase tracking-widest pb-2 border-b border-gray-50">
                          <span className="col-span-6">Test</span>
                          <span className="col-span-2 text-center">Attempts</span>
                          <span className="col-span-2 text-center">Avg. Score</span>
                          <span className="col-span-2 text-right">Completion Rate</span>
                       </div>
                       <div className="space-y-5">
                          {topTests.map((test, i) => (
                             <div key={i} className="grid grid-cols-12 items-center group">
                                <div className="col-span-6 flex items-center gap-2">
                                   <div className={`w-1.5 h-6 rounded-full ${test.color}`} />
                                   <span className="text-[11px] font-bold text-gray-700 truncate">{test.name}</span>
                                </div>
                                <span className="col-span-2 text-[11px] font-black text-gray-900 text-center">{test.attempts}</span>
                                <span className="col-span-2 text-[11px] font-black text-gray-900 text-center">{test.score}</span>
                                <div className="col-span-2 text-right">
                                   <span className="text-[10px] font-black text-gray-900">{test.completion}</span>
                                   <div className="w-full h-1 bg-gray-50 rounded-full mt-1 overflow-hidden">
                                      <div className={`h-full ${test.color}`} style={{ width: test.completion }} />
                                   </div>
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>

              {/* Insights Footer */}
              <div className="grid grid-cols-4 gap-6 pt-4">
                 <InsightCard icon={<Zap size={16} />} title="Highest Attempts" sub="May 28, 2024" value="3,842 attempts" color="text-orange-600" bg="bg-orange-50" />
                 <InsightCard icon={<Trophy size={16} />} title="Best Performance" sub="Users score highest in" value="Current Affairs" color="text-green-600" bg="bg-green-50" />
                 <InsightCard icon={<AlertCircle size={16} />} title="Needs Improvement" sub="Polity average score is" value="67.8%" color="text-rose-600" bg="bg-rose-50" />
                 <InsightCard icon={<TrendingUp size={16} />} title="User Growth" sub="18.3% more users" value="compared to last 30 days" color="text-blue-600" bg="bg-blue-50" />
              </div>
           </div>

           {/* Right Sidebar */}
           <div className="w-80 shrink-0 space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                 <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">User Engagement</h3>
                 <div className="h-48 w-full relative mb-8">
                    <ResponsiveContainer width="100%" height="100%">
                       <PieChart>
                          <Pie
                             data={[...engagementData]}
                             innerRadius={50}
                             outerRadius={70}
                             paddingAngle={5}
                             dataKey="value"
                             stroke="none"
                          >
                             {engagementData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                             ))}
                          </Pie>
                       </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className="text-lg font-black text-gray-900 leading-none">{data?.totalUsers || 0}</span>
                       <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Total Users</span>
                    </div>
                 </div>
                 <div className="space-y-4">
                    {engagementData.map(item => (
                       <div key={item.name} className="flex justify-between items-center">
                          <div className="flex items-center gap-3">
                             <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                             <span className="text-xs font-black text-gray-500 uppercase tracking-widest">{item.name}</span>
                          </div>
                          <div className="text-right">
                             <p className="text-xs font-black text-gray-900 leading-none">{item.value.toLocaleString()}</p>
                             <p className="text-[9px] text-gray-300 font-bold uppercase">({data?.totalUsers ? ((item.value / data.totalUsers) * 100).toFixed(1) : 0}%)</p>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Activity Feed</h3>
                    <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All</button>
                 </div>
                  <div className="space-y-6">
                     {/* Static Activity Feed since there is no endpoint for it yet */}
                     <p className="text-gray-500 text-xs italic">No recent activity found.</p>
                  </div>
                 <button className="w-full mt-8 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all">
                    View All Activity
                 </button>
              </div>

              <div className="bg-blue-600 p-6 rounded-3xl relative overflow-hidden group cursor-pointer shadow-xl shadow-blue-100/50">
                 <div className="relative z-10">
                    <h3 className="text-white font-black text-sm uppercase tracking-widest mb-2">Want detailed analytics?</h3>
                    <p className="text-blue-100 text-[10px] font-medium leading-relaxed mb-6">Explore advanced reports and custom insights.</p>
                    <button className="bg-white text-blue-600 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all">
                       View Detailed Reports
                    </button>
                 </div>
                 <BarChart3 className="absolute -bottom-4 -right-4 w-32 h-32 text-blue-500/20 group-hover:scale-110 transition-transform" />
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}

function MetricCard({ title, value, trend, icon, color, sub }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-all">
      <div className={`p-4 rounded-xl ${color} transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <div className="min-w-0">
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 truncate">{title}</h4>
        <div className="flex items-end gap-1.5">
          <span className="text-xl font-black text-gray-900 leading-none">{value}</span>
          {trend && <span className="text-[9px] font-black text-green-600 whitespace-nowrap">{trend}</span>}
        </div>
        {sub ? (
           <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter mt-1">{sub}</p>
        ) : (
           <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mt-1">vs last 30 days</p>
        )}
      </div>
    </div>
  );
}

function InsightCard({ icon, title, sub, value, color, bg }: any) {
   return (
      <div className={`${bg} p-4 rounded-2xl border border-transparent hover:border-white/50 transition-all flex items-start gap-3`}>
         <div className={`p-2 rounded-lg bg-white ${color} shadow-sm`}>{icon}</div>
         <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{title}</p>
            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-tighter leading-tight">{sub}</p>
            <p className={`text-[11px] font-black ${color} mt-1.5 uppercase`}>{value}</p>
         </div>
      </div>
   );
}

function ActivityItem({ user, action, target, time, icon }: any) {
   return (
      <div className="flex items-start gap-3 group">
         <div className="relative shrink-0">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user}`} className="w-8 h-8 rounded-full bg-gray-50 group-hover:scale-110 transition-transform shadow-sm" alt="" />
            <div className="absolute -bottom-1 -right-1 p-1 bg-white rounded-full shadow-sm">
               {icon}
            </div>
         </div>
         <div className="flex-1 min-w-0">
            <p className="text-[10px] leading-tight">
               <span className="font-black text-gray-900">{user}</span>
               <span className="text-gray-400 font-bold ml-1">{action}</span>
            </p>
            {target && <p className="text-[10px] font-black text-blue-600 truncate mt-0.5">{target}</p>}
            <p className="text-[9px] text-gray-300 font-bold uppercase tracking-tighter mt-1">{time}</p>
         </div>
      </div>
   );
}

function FilterDropdown({ label }: { label: string }) {
  return (
    <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all">
      {label}
      <ChevronDown className="w-4 h-4 text-gray-400" />
    </button>
  );
}
