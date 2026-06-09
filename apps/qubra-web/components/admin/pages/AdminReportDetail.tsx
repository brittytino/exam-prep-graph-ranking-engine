"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Download, Share2, Edit2, MoreVertical, 
  ChevronRight, TrendingUp, TrendingDown,
  BarChart3, Users, Clock, CheckCircle2,
  PieChart as PieChartIcon, ArrowRight,ChevronDown ,
  Info, Zap, FileText, Calendar, Mail,
  Plus, History, Filter, Send, Play,
  Pause, Copy, Trash2
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, 
  Legend, ComposedChart
} from 'recharts';

const chartData = [
  { name: 'May 12-18', score: 72, completion: 65, time: 90 },
  { name: 'May 19-25', score: 74, completion: 68, time: 85 },
  { name: 'May 26 - Jun 01', score: 71, completion: 64, time: 95 },
  { name: 'Jun 02-08', score: 73, completion: 67, time: 88 },
  { name: 'Jun 09-11', score: 72, completion: 66, time: 92 },
];

const categoryData = [
  { name: 'General Studies', score: 72.4, completion: 68.9, attempts: 12542 },
  { name: 'Aptitude & Mental Ability', score: 71.2, completion: 65.3, attempts: 8231 },
  { name: 'General Tamil', score: 69.4, completion: 64.7, attempts: 6813 },
  { name: 'Current Affairs', score: 74.1, completion: 70.2, attempts: 5342 },
  { name: 'General Science', score: 72.6, completion: 66.5, attempts: 4125 },
];

export function AdminReportDetail() {
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Report Detail" breadcrumbs={['Dashboard', 'Analytics', 'Reports', 'Scheduled Reports', 'Category Performance Overview']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
             <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-bold text-gray-900">Category Performance Overview</h2>
                <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-green-100">Active</span>
             </div>
            <p className="text-gray-500 font-medium">Tabular Report • Weekly • May 12 – Jun 11, 2024 (Last 30 Days)</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Download className="w-4 h-4 text-gray-400" />
                Download
                <ChevronDown className="w-4 h-4 text-gray-400" />
             </button>
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Share2 className="w-4 h-4 text-gray-400" />
                Share
                <ChevronDown className="w-4 h-4 text-gray-400" />
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Edit2 className="w-4 h-4" />
                Edit Report
             </button>
             <button className="p-2.5 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-gray-900 transition-all shadow-sm">
                <MoreVertical size={20} />
             </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-8 px-2 overflow-x-auto custom-scrollbar whitespace-nowrap">
           {['Overview', 'Data', 'Filters', 'Recipients', 'Delivery', 'Activity Log'].map(tab => (
              <button
                 key={tab}
                 onClick={() => setActiveTab(tab)}
                 className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === tab ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                 {tab}
                 {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-full" />}
              </button>
           ))}
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* Metrics */}
             <div className="grid grid-cols-5 gap-6">
                <StatCard label="Total Tests" value="152" trend="+8.6%" color="blue" />
                <StatCard label="Total Attempts" value="37,053" trend="+12.4%" color="orange" />
                <StatCard label="Average Score" value="72.0%" trend="+3.5%" color="green" />
                <StatCard label="Completion Rate" value="67.1%" trend="+2.8%" color="blue" />
                <StatCard label="Average Time" value="1h 14m" trend="-4.3%" color="purple" down />
             </div>

             <div className="grid grid-cols-2 gap-8">
                {/* Performance Over Time */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <div className="flex justify-between items-center mb-8">
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Performance Over Time</h3>
                      <div className="text-blue-600 cursor-pointer"><Info size={16} /></div>
                   </div>
                   <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                         <ComposedChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                            <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} />
                            <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }} />
                            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                            <Bar yAxisId="left" dataKey="time" name="Average Time (hh:mm)" fill="#6366F1" radius={[4, 4, 0, 0]} opacity={0.4} barSize={32} />
                            <Line yAxisId="left" type="monotone" dataKey="score" name="Average Score (%)" stroke="#10B981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                            <Line yAxisId="left" type="monotone" dataKey="completion" name="Completion Rate (%)" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                         </ComposedChart>
                      </ResponsiveContainer>
                   </div>
                </div>

                {/* Performance by Category */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Performance by Category</h3>
                   <div className="overflow-hidden rounded-2xl border border-gray-50">
                      <table className="w-full text-left">
                         <thead className="bg-gray-50/50 border-b border-gray-50">
                            <tr>
                               <th className="px-4 py-3 text-[9px] font-black text-gray-400 uppercase tracking-widest">Category</th>
                               <th className="px-4 py-3 text-[9px] font-black text-gray-400 uppercase tracking-widest text-center">Avg Score</th>
                               <th className="px-4 py-3 text-[9px] font-black text-gray-400 uppercase tracking-widest text-center">Completion</th>
                               <th className="px-4 py-3 text-[9px] font-black text-gray-400 uppercase tracking-widest text-right">Attempts</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-50">
                            {categoryData.slice(0, 5).map((row, i) => (
                               <tr key={i} className="hover:bg-gray-50/30 transition-colors">
                                  <td className="px-4 py-4 text-[11px] font-black text-gray-900 uppercase tracking-tighter">{row.name}</td>
                                  <td className="px-4 py-4 text-center text-[11px] font-black text-green-600">{row.score}%</td>
                                  <td className="px-4 py-4 text-center text-[11px] font-black text-blue-600">{row.completion}%</td>
                                  <td className="px-4 py-4 text-right text-[11px] font-black text-gray-500">{row.attempts.toLocaleString()}</td>
                               </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                   <button className="w-full mt-6 py-2.5 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center justify-center gap-2">
                      View full data <ArrowRight size={14} />
                   </button>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-8">
                {/* Top Performing */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <div className="flex items-center gap-3 mb-8">
                      <div className="p-2 bg-green-50 text-green-600 rounded-xl"><TrendingUp size={18} /></div>
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Top Performing Categories</h3>
                   </div>
                   <div className="space-y-4">
                      {categoryData.sort((a,b) => b.score - a.score).slice(0, 3).map((row, i) => (
                         <RankingRow key={i} name={row.name} score={row.score} completion={row.completion} attempts={row.attempts} />
                      ))}
                   </div>
                   <button className="w-full mt-8 py-2.5 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center justify-center gap-2">
                      View all categories <ArrowRight size={14} />
                   </button>
                </div>

                {/* Lowest Performing */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <div className="flex items-center gap-3 mb-8">
                      <div className="p-2 bg-rose-50 text-rose-600 rounded-xl"><TrendingDown size={18} /></div>
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Lowest Performing Categories</h3>
                   </div>
                   <div className="space-y-4">
                      {categoryData.sort((a,b) => a.score - b.score).slice(0, 2).map((row, i) => (
                         <RankingRow key={i} name={row.name} score={row.score} completion={row.completion} attempts={row.attempts} />
                      ))}
                   </div>
                   <button className="w-full mt-8 py-2.5 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center justify-center gap-2">
                      View all categories <ArrowRight size={14} />
                   </button>
                </div>
             </div>

             {/* Insights */}
             <div className="bg-blue-50/30 p-8 rounded-3xl border border-blue-100 relative group overflow-hidden">
                <div className="relative z-10">
                   <div className="p-3 bg-white rounded-2xl w-fit mb-6 shadow-sm text-blue-600 group-hover:scale-110 transition-transform">
                      <Zap size={20} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-4">Insights & Summary</h3>
                   <div className="space-y-3">
                      <InsightItem text="Current Affairs has the highest average score (74.1%) and completion rate (70.2%)." />
                      <InsightItem text="General Tamil has the lowest average score (69.4%) among all categories." />
                      <InsightItem text="Average time spent on tests has decreased by 4.3% compared to the previous 30 days." />
                      <InsightItem text="Overall performance shows a positive trend in sessions and completion rates." />
                   </div>
                   <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline mt-8 flex items-center gap-2">
                      View detailed insights <ArrowRight size={14} />
                   </button>
                </div>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Report Details</h3>
                <div className="space-y-6">
                   <DetailItem label="Report Name" value="Category Performance Overview" />
                   <DetailItem label="Report Type" value="Tabular Report" />
                   <DetailItem label="Data Source" value="Test Analytics" />
                   <DetailItem label="Date Range" value="May 12, 2024 - Jun 11, 2024 (Last 30 Days)" />
                   <DetailItem label="Schedule" value="Weekly on Monday at 09:00 AM (IST)" />
                   <DetailItem label="Delivery Method" value="Email" />
                   <DetailItem label="File Format" value="PDF" />
                   <div className="pt-4 border-t border-gray-50">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Created By</p>
                      <div className="flex items-center gap-3">
                         <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" className="w-8 h-8 rounded-full bg-gray-50" alt="" />
                         <div>
                            <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter leading-none mb-1">Admin</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">May 12, 2024 at 10:30 AM</p>
                         </div>
                      </div>
                   </div>
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Recipients (3)</h3>
                </div>
                <div className="space-y-4">
                   <RecipientRow name="Karthik R." email="karthik.r@qubra.com" role="Admin" />
                   <RecipientRow name="Priya S." email="priya.s@qubra.com" role="Manager" />
                   <RecipientRow name="Vignesh M." email="vignesh.m@qubra.com" role="Super Admin" />
                </div>
                <button className="w-full mt-8 py-3 bg-white border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 shadow-sm">
                   Manage Recipients <ArrowRight size={14} />
                </button>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Actions</h3>
                <div className="space-y-3">
                   <ActionButton icon={<Pause size={14} />} label="Pause Schedule" />
                   <ActionButton icon={<Copy size={14} />} label="Duplicate Report" />
                   <ActionButton icon={<Download size={14} />} label="Export Data (CSV)" />
                   <ActionButton icon={<Trash2 size={14} />} label="Delete Report" color="text-rose-600 border-rose-100 bg-rose-50/30" />
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, trend, color, down }: any) {
   return (
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
         <div className="flex justify-between items-start mb-4">
            <div className={`p-2.5 rounded-xl bg-${color}-50 text-${color}-600 group-hover:scale-110 transition-transform`}>
               {label === 'Total Tests' ? <FileText size={16} /> : label === 'Total Attempts' ? <Users size={16} /> : label === 'Average Score' ? <Zap size={16} /> : <Clock size={16} />}
            </div>
         </div>
         <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
         <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-gray-900 leading-none">{value}</span>
            <span className={`text-[9px] font-black flex items-center gap-0.5 ${down ? 'text-rose-600' : 'text-green-600'}`}>
               {down ? <TrendingDown size={10} /> : <TrendingUp size={10} />}
               {trend}
            </span>
         </div>
         <p className="text-[7px] text-gray-300 font-bold uppercase tracking-widest mt-1">vs Apr 12 - May 11</p>
      </div>
   );
}

function RankingRow({ name, score, completion, attempts }: any) {
   return (
      <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-50 flex items-center justify-between group hover:bg-white hover:shadow-sm transition-all">
         <div className="space-y-1">
            <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">{name}</p>
            <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">{attempts.toLocaleString()} attempts</p>
         </div>
         <div className="text-right">
            <p className="text-[11px] font-black text-gray-900">{score}%</p>
            <p className="text-[9px] text-blue-600 font-bold uppercase tracking-widest">{completion}% Rate</p>
         </div>
      </div>
   );
}

function InsightItem({ text }: { text: string }) {
   return (
      <div className="flex items-start gap-3">
         <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
         <p className="text-[11px] text-gray-600 font-medium leading-relaxed uppercase tracking-tighter">{text}</p>
      </div>
   );
}

function DetailItem({ label, value }: any) {
   return (
      <div className="space-y-1">
         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">{label}</p>
         <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter leading-tight">{value}</p>
      </div>
   );
}

function RecipientRow({ name, email, role }: any) {
   return (
      <div className="flex items-center justify-between group">
         <div className="flex items-center gap-3">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`} className="w-6 h-6 rounded-full bg-gray-50" alt="" />
            <div className="min-w-0">
               <p className="text-[10px] font-black text-gray-900 uppercase tracking-tighter truncate leading-none mb-1">{name}</p>
               <p className="text-[8px] text-gray-400 font-bold lowercase truncate leading-none">{email}</p>
            </div>
         </div>
         <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
            role === 'Admin' ? 'bg-blue-50 text-blue-600' : 
            role === 'Super Admin' ? 'bg-purple-50 text-purple-600' : 
            'bg-green-50 text-green-600'
         }`}>{role}</span>
      </div>
   );
}

function ActionButton({ icon, label, color = 'text-gray-700 bg-white border-gray-100' }: any) {
   return (
      <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl border text-[10px] font-black uppercase tracking-widest hover:shadow-sm transition-all ${color}`}>
         {icon}
         {label}
      </button>
   );
}
