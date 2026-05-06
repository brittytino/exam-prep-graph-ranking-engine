"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Users, CheckCircle2, Clock, FileText, 
  Search, Filter, ChevronDown, MoreVertical, 
  ChevronLeft, ChevronRight, Eye, Edit2, 
  TrendingUp, BarChart2, Download, RefreshCw, 
  Send, HelpCircle, ExternalLink, X, Calendar,
  Trophy, AlertCircle
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const attempts = [
  { id: 1, user: 'Karthik R.', email: 'karthik.r@example.com', status: 'Completed', score: '289 / 300', percentage: '96.3%', time: '2h 28m', started: 'Jun 11, 2024 09:15 AM', submitted: 'Jun 11, 2024 11:43 AM' },
  { id: 2, user: 'Priya S.', email: 'priya.s@example.com', status: 'Completed', score: '264 / 300', percentage: '88.0%', time: '2h 35m', started: 'Jun 11, 2024 08:42 AM', submitted: 'Jun 11, 2024 11:17 AM' },
  { id: 3, user: 'Vignesh M.', email: 'vignesh.m@example.com', status: 'Completed', score: '247 / 300', percentage: '82.3%', time: '2h 41m', started: 'Jun 11, 2024 07:30 AM', submitted: 'Jun 11, 2024 10:11 AM' },
  { id: 4, user: 'Arun Kumar', email: 'arun.k@example.com', status: 'Completed', score: '234 / 300', percentage: '78.0%', time: '2h 50m', started: 'Jun 11, 2024 07:15 AM', submitted: 'Jun 11, 2024 10:05 AM' },
  { id: 5, user: 'Sneha T.', email: 'sneha.t@example.com', status: 'Completed', score: '227 / 300', percentage: '75.6%', time: '2h 55m', started: 'Jun 11, 2024 06:58 AM', submitted: 'Jun 11, 2024 09:53 AM' },
  { id: 6, user: 'Dinesh P.', email: 'dinesh.p@example.com', status: 'In Progress', score: '168 / 300', percentage: '56.0%', time: '1h 32m', started: 'Jun 11, 2024 10:20 AM', submitted: '-' },
  { id: 7, user: 'Meena R.', email: 'meena.r@example.com', status: 'Not Submitted', score: '-', percentage: '-', time: '1h 05m', started: 'Jun 11, 2024 09:45 AM', submitted: '-' },
];

const attemptOverview = [
  { name: 'Completed', value: 21245, color: '#10B981' },
  { name: 'In Progress', value: 2153, color: '#3B82F6' },
  { name: 'Not Submitted', value: 1944, color: '#F43F5E' },
];

export function AdminTestAttempts() {
  const [activeTab, setActiveTab] = useState('All Attempts');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Test Attempts" breadcrumbs={['Dashboard', 'Tests', 'TNPSC Group 4 Full Test 01', 'Attempts']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Test Attempts</h2>
            <p className="text-gray-500 font-medium">View and analyze all attempts for this test.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Download className="w-4 h-4 text-gray-400" />
                Export
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Filter className="w-4 h-4" />
                Filter
             </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-6 gap-4 mb-8">
          <StatCard title="Total Attempts" value="25,342" sub="100% of attempts" icon={<Users size={16} />} color="bg-blue-50 text-blue-600" />
          <StatCard title="Average Score" value="72.4%" sub="↑ 6.3% vs last 30 days" icon={<TrendingUp size={16} />} color="bg-green-50 text-green-600" />
          <StatCard title="Average Time" value="1h 18m 45s" sub="↓ 4.6% vs last 30 days" icon={<Clock size={16} />} color="bg-orange-50 text-orange-600" />
          <StatCard title="Completed" value="21,245" sub="83.8% of attempts" icon={<CheckCircle2 size={16} />} color="bg-green-50 text-green-600" />
          <StatCard title="In Progress" value="2,153" sub="8.5% of attempts" icon={<Clock size={16} />} color="bg-blue-50 text-blue-600" />
          <StatCard title="Not Submitted" value="1,944" sub="7.7% of attempts" icon={<X size={16} />} color="bg-rose-50 text-rose-600" />
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0">
             {/* Tabs & Toolbar */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-8">
                <div className="px-8 border-b border-gray-50">
                   <div className="flex gap-8">
                      {['All Attempts', 'Completed', 'In Progress', 'Not Submitted'].map(tab => (
                        <button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          className={`py-6 text-[10px] font-black uppercase tracking-widest relative transition-all ${
                             activeTab === tab ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                          }`}
                        >
                          {tab}
                          {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-full" />}
                        </button>
                      ))}
                   </div>
                </div>
                <div className="p-4 bg-gray-50/30 flex items-center gap-4">
                   <div className="relative flex-1 max-w-sm">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                         type="text" 
                         placeholder="Search by user name or email..." 
                         className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all"
                      />
                   </div>
                   <FilterDropdown label="All Status" />
                   <FilterDropdown label="All Categories" />
                   <div className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all cursor-pointer">
                      <Calendar size={14} className="text-gray-400" />
                      May 12 - Jun 11, 2024
                   </div>
                   <button className="flex items-center gap-2 px-4 py-2.5 text-blue-600 text-[10px] font-black uppercase tracking-widest hover:underline ml-auto">
                      <Filter size={14} /> More Filters
                   </button>
                </div>
             </div>

             {/* Table */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                   <table className="w-full text-sm text-left">
                      <thead className="text-[10px] text-gray-400 uppercase tracking-widest font-black bg-gray-50/30 border-b border-gray-50">
                         <tr>
                            <th className="px-8 py-5 w-10"><div className="w-4 h-4 rounded border border-gray-300" /></th>
                            <th className="px-4 py-5">User</th>
                            <th className="px-8 py-5 text-center">Status</th>
                            <th className="px-8 py-5 text-center">Score</th>
                            <th className="px-8 py-5 text-center">Percentage</th>
                            <th className="px-8 py-5 text-center">Time Taken</th>
                            <th className="px-8 py-5">Started On</th>
                            <th className="px-8 py-5">Submitted On</th>
                            <th className="px-8 py-5 text-right">Actions</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                         {attempts.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                               <td className="px-8 py-5"><div className="w-4 h-4 rounded border border-gray-300" /></td>
                               <td className="px-4 py-5">
                                  <div className="flex items-center gap-3">
                                     <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.user}`} className="w-8 h-8 rounded-full bg-gray-100" alt="" />
                                     <div>
                                        <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter leading-none mb-1">{item.user}</p>
                                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none">{item.email}</p>
                                     </div>
                                  </div>
                               </td>
                               <td className="px-8 py-5 text-center">
                                  <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                     item.status === 'Completed' ? 'bg-green-50 text-green-600' :
                                     item.status === 'In Progress' ? 'bg-blue-50 text-blue-600' :
                                     'bg-rose-50 text-rose-600'
                                  }`}>{item.status}</span>
                               </td>
                               <td className="px-8 py-5 text-center font-black text-gray-900">{item.score}</td>
                               <td className="px-8 py-5 text-center font-black text-gray-500">{item.percentage}</td>
                               <td className="px-8 py-5 text-center font-bold text-gray-500 uppercase tracking-tighter text-[11px]">{item.time}</td>
                               <td className="px-8 py-5">
                                  <p className="text-[10px] font-black text-gray-900 uppercase tracking-tighter mb-0.5">{item.started.split(' ')[0]} {item.started.split(' ')[1]}, {item.started.split(' ')[2]}</p>
                                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{item.started.split(' ').slice(3).join(' ')}</p>
                               </td>
                               <td className="px-8 py-5">
                                  {item.submitted !== '-' ? (
                                     <>
                                        <p className="text-[10px] font-black text-gray-900 uppercase tracking-tighter mb-0.5">{item.submitted.split(' ')[0]} {item.submitted.split(' ')[1]}, {item.submitted.split(' ')[2]}</p>
                                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{item.submitted.split(' ').slice(3).join(' ')}</p>
                                     </>
                                  ) : (
                                     <span className="text-gray-300">—</span>
                                  )}
                               </td>
                               <td className="px-8 py-5 text-right whitespace-nowrap">
                                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                     <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Eye size={14} /></button>
                                     <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"><Edit2 size={14} /></button>
                                     <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"><MoreVertical size={14} /></button>
                                  </div>
                               </td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
                <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 10 of 25,342 attempts</p>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                    {[1, 2, 3, '...', 2535].map((p, i) => (
                      <button key={i} className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold text-xs ${p === 1 ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>{p}</button>
                    ))}
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronRight size={16} /></button>
                    <div className="ml-4 flex items-center gap-2 border border-gray-100 rounded-xl px-3 py-1.5 cursor-pointer hover:bg-gray-50">
                      <span className="text-xs text-gray-700 font-black uppercase tracking-widest">10 / page</span>
                      <ChevronDown size={14} className="text-gray-400" />
                    </div>
                  </div>
                </div>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Attempt Overview</h3>
                <div className="flex items-center gap-8 mb-8">
                   <div className="h-32 w-32 relative shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                            <Pie
                               data={attemptOverview}
                               innerRadius={40}
                               outerRadius={60}
                               paddingAngle={5}
                               dataKey="value"
                               stroke="none"
                            >
                               {attemptOverview.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                               ))}
                            </Pie>
                         </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className="text-sm font-black text-gray-900 leading-none">25,342</span>
                         <span className="text-[7px] font-black text-gray-400 uppercase tracking-tighter mt-0.5">Attempts</span>
                      </div>
                   </div>
                   <div className="flex-1 space-y-3">
                      {attemptOverview.map(item => (
                         <div key={item.name} className="flex justify-between items-center group">
                            <div className="flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                               <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{item.name}</span>
                            </div>
                            <span className="text-[9px] font-black text-gray-900 uppercase tracking-widest leading-none">{((item.value / 25342) * 100).toFixed(1)}% ({item.value.toLocaleString()})</span>
                         </div>
                      ))}
                   </div>
                </div>

                <div className="space-y-4 pt-8 border-t border-gray-50">
                   <div className="flex justify-between items-center mb-4">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Top Performers</h4>
                      <button className="text-[8px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All</button>
                   </div>
                   {[
                      { rank: 1, name: 'Karthik R.', score: '96.3%', color: 'text-orange-400' },
                      { rank: 2, name: 'Priya S.', score: '88.0%', color: 'text-gray-400' },
                      { rank: 3, name: 'Vignesh M.', score: '82.3%', color: 'text-orange-700' },
                      { rank: 4, name: 'Arun Kumar', score: '78.0%', color: 'text-gray-300' },
                      { rank: 5, name: 'Sneha T.', score: '75.6%', color: 'text-gray-300' },
                   ].map(item => (
                      <div key={item.rank} className="flex items-center justify-between group">
                         <div className="flex items-center gap-3">
                            <div className={`w-5 h-5 flex items-center justify-center rounded-lg bg-gray-50 text-[10px] font-black transition-colors ${item.color}`}>
                               {item.rank === 1 ? <Trophy size={10} /> : item.rank}
                            </div>
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.name}`} className="w-6 h-6 rounded-full bg-gray-50" alt="" />
                            <span className="text-[10px] font-black text-gray-700 uppercase tracking-tighter">{item.name}</span>
                         </div>
                         <span className="text-[10px] font-black text-green-600">{item.score}</span>
                      </div>
                   ))}
                </div>

                <div className="space-y-3 pt-8 mt-8 border-t border-gray-50">
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Quick Actions</h4>
                   <QuickActionButton icon={<BarChart2 size={16} />} label="View Analytics" color="blue" />
                   <QuickActionButton icon={<Download size={16} />} label="Download Report" color="green" />
                   <QuickActionButton icon={<RefreshCw size={16} />} label="Reset Attempts" color="orange" />
                   <QuickActionButton icon={<Send size={16} />} label="Send Reminder" color="blue" />
                </div>
             </div>

             <div className="bg-blue-600 p-8 rounded-3xl shadow-xl shadow-blue-100 relative overflow-hidden group">
                <div className="relative z-10">
                   <HelpCircle size={24} className="text-white/20 mb-6" />
                   <h4 className="text-white font-black text-lg uppercase tracking-tighter mb-2">Need Help?</h4>
                   <p className="text-blue-100 text-[10px] font-medium leading-relaxed mb-8 uppercase tracking-widest">Learn how test attempts and scoring work.</p>
                   <button className="w-full py-3 bg-white text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-black/10">
                      View Documentation <ExternalLink size={14} />
                   </button>
                </div>
                <AlertCircle className="absolute -bottom-6 -right-6 w-32 h-32 text-white/5 group-hover:scale-110 transition-transform" />
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, sub, icon, color }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm transition-all hover:shadow-md group">
      <div className={`p-3 rounded-xl w-fit mb-4 transition-transform group-hover:scale-110 ${color}`}>
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</h4>
        <p className="text-xl font-black text-gray-900 leading-none mb-1.5">{value}</p>
        <p className="text-[8px] font-black uppercase tracking-widest text-gray-300 leading-none">{sub}</p>
      </div>
    </div>
  );
}

function FilterDropdown({ label }: { label: string }) {
  return (
    <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all">
      {label}
      <ChevronDown className="w-4 h-4 text-gray-400" />
    </button>
  );
}

function QuickActionButton({ icon, label, color }: any) {
   const styles: any = {
      blue: 'bg-blue-50 text-blue-600 border-blue-50 hover:bg-blue-100',
      green: 'bg-green-50 text-green-600 border-green-50 hover:bg-green-100',
      orange: 'bg-orange-50 text-orange-600 border-orange-50 hover:bg-orange-100',
   };
   return (
      <button className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group ${styles[color]}`}>
         <div className="flex items-center gap-3">
            <div className="transition-transform group-hover:scale-110">
               {icon}
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
         </div>
         <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
      </button>
   );
}
