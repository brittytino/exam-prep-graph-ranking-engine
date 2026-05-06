"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import {
  Users, CheckCircle2, Clock, FileText, Trophy, Eye, Edit3, MoreVertical,
  PlusCircle, Copy, BarChart2, Download, Trash2, ArrowRight, ChevronDown,
  Info, TrendingUp, TrendingDown, Target, Globe, Calendar
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const performanceData = [
  { name: 'May 12', avg: 45, top: 68, attempts: 20 },
  { name: 'May 16', avg: 60, top: 72, attempts: 30 },
  { name: 'May 20', avg: 50, top: 78, attempts: 35 },
  { name: 'May 24', avg: 65, top: 80, attempts: 40 },
  { name: 'May 28', avg: 58, top: 75, attempts: 45 },
  { name: 'Jun 01', avg: 72, top: 85, attempts: 55 },
  { name: 'Jun 05', avg: 68, top: 90, attempts: 50 },
  { name: 'Jun 11', avg: 75, top: 96, attempts: 60 },
];

const scoreDistribution = [
  { name: '90% and above', value: 2345, color: '#10B981' },
  { name: '75% - 89%', value: 6543, color: '#6366F1' },
  { name: '50% - 74%', value: 11234, color: '#F59E0B' },
  { name: 'Below 50%', value: 5220, color: '#F43F5E' },
];

export function AdminTestAnalytics() {
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Test Analytics" breadcrumbs={['Dashboard', 'Tests', 'TNPSC Group 4 Full Test 01']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-3xl font-bold text-gray-900">TNPSC Group 4 Full Test 01</h2>
              <span className="px-2.5 py-1 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-green-100">Published</span>
            </div>
            <p className="text-gray-500 font-medium">Full length test covering all sections as per the latest pattern.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
              <Eye className="w-4 h-4 text-gray-400" />
              Preview Test
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
              <Edit3 className="w-4 h-4 text-gray-400" />
              Edit Test
            </button>
            <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
               <Download className="w-4 h-4" />
               Export Report
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-8 px-2">
          {['Overview', 'Questions', 'Attempts', 'Analytics', 'Settings'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-sm font-bold transition-all relative ${activeTab === tab ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              {tab}
              {tab === 'Questions' && <span className="ml-1.5 px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-[10px] font-black">200</span>}
              {tab === 'Attempts' && <span className="ml-1.5 px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-[10px] font-black">25,342</span>}
              {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
            </button>
          ))}
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-5 gap-6 mb-8">
          <StatCard title="Total Attempts" value="25,342" trend="+18.7%" icon={<Users className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Average Score" value="72.4%" trend="+6.3%" icon={<CheckCircle2 className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Average Time" value="1h 18m 45s" trend="-4.6%" icon={<Clock className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Completion Rate" value="68.9%" trend="+7.8%" icon={<FileText className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Top Score" value="96.5%" sub="by Karthik R." icon={<Trophy className="text-orange-600" />} color="bg-orange-50" />
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-6">
            {/* Performance Overview Chart */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><TrendingUp size={16} /></div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Performance Overview</h3>
                </div>
                <select className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-2 rounded-xl border-none focus:ring-0">
                  <option>Last 30 Days</option>
                </select>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} tickFormatter={(val) => `${val}%`} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }} />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                    <Line type="monotone" name="Avg Score" dataKey="avg" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                    <Line type="monotone" name="Top Score" dataKey="top" stroke="#10B981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                    <Line type="monotone" name="Attempts" dataKey="attempts" stroke="#6366F1" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Score Distribution */}
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Score Distribution</h3>
                <div className="flex items-center gap-8">
                  <div className="h-48 w-48 relative shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={scoreDistribution}
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={5}
                          dataKey="value"
                          stroke="none"
                        >
                          {scoreDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-black text-gray-900 leading-none">25,342</span>
                      <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Total Attempts</span>
                    </div>
                  </div>
                  <div className="flex-1 space-y-4">
                    {scoreDistribution.map(item => (
                      <div key={item.name} className="flex justify-between items-center group">
                        <div className="flex items-center gap-2">
                           <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                           <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.name}</span>
                        </div>
                        <div className="text-right">
                           <p className="text-[11px] font-black text-gray-900">{item.value.toLocaleString()}</p>
                           <p className="text-[9px] text-gray-300 font-bold uppercase">({((item.value / 25342) * 100).toFixed(1)}%)</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-4">
                  <QuickActionButton icon={<Edit3 size={16} />} label="Edit Test" color="blue" />
                  <QuickActionButton icon={<PlusCircle size={16} />} label="Add Questions" color="green" />
                  <QuickActionButton icon={<Copy size={16} />} label="Duplicate Test" color="purple" />
                  <QuickActionButton icon={<BarChart2 size={16} />} label="View Analytics" color="blue" />
                  <QuickActionButton icon={<Download size={16} />} label="Download Report" color="gray" />
                  <QuickActionButton icon={<Trash2 size={16} />} label="Unpublish Test" color="red" />
                </div>
              </div>
            </div>

            {/* Recent Attempts */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
               <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center">
                  <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Recent Attempts</h3>
                  <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center gap-1">
                     View All <ArrowRight size={12} />
                  </button>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                     <thead className="text-[10px] text-gray-400 uppercase tracking-widest font-black bg-gray-50/30 border-b border-gray-50">
                        <tr>
                           <th className="px-8 py-4">User</th>
                           <th className="px-8 py-4">Score</th>
                           <th className="px-8 py-4">Time Taken</th>
                           <th className="px-8 py-4">Attempted On</th>
                           <th className="px-8 py-4 text-right">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                        {['Karthik R.', 'Priya S.', 'Vignesh M.', 'Arun Kumar', 'Sneha T.'].map((user, i) => (
                           <tr key={i} className="hover:bg-gray-50/50 transition-colors group">
                              <td className="px-8 py-4">
                                 <div className="flex items-center gap-3">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user}`} className="w-8 h-8 rounded-full bg-gray-100" alt="" />
                                    <span className="font-bold text-gray-900">{user}</span>
                                 </div>
                              </td>
                              <td className="px-8 py-4">
                                 <span className="font-black text-green-600">{i === 0 ? '96.5%' : i === 1 ? '88.0%' : '82.3%'}</span>
                                 <span className="text-[10px] text-gray-400 font-bold ml-2">(289/300)</span>
                              </td>
                              <td className="px-8 py-4 font-bold text-gray-600 text-[11px]">2h 28m</td>
                              <td className="px-8 py-4 font-bold text-gray-400 text-[11px]">Jun 11, 2024, 09:15 AM</td>
                              <td className="px-8 py-4 text-right">
                                 <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Eye size={16} /></button>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
          </div>

          <div className="w-80 shrink-0 space-y-6">
            {/* Section-wise Average Score */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Section Analysis</h3>
              <div className="space-y-6">
                <SectionScore section="General Studies" score="76.8%" color="bg-blue-600" />
                <SectionScore section="Aptitude & Mental Ability" score="71.2%" color="bg-green-600" />
                <SectionScore section="General Tamil" score="69.4%" color="bg-orange-600" />
                <SectionScore section="Current Affairs" score="74.1%" color="bg-purple-600" />
              </div>
              <button className="w-full mt-8 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                 Full Section Report <ArrowRight size={14} />
              </button>
            </div>

            {/* Test Information */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Test Information</h3>
              <div className="space-y-4">
                <InfoRow label="Test Type" value="Full Test" icon={<FileText size={12} />} />
                <InfoRow label="Category" value="TNPSC Group 4" icon={<Target size={12} />} />
                <InfoRow label="Questions" value="200" icon={<CheckCircle2 size={12} />} />
                <InfoRow label="Duration" value="3h 00m" icon={<Clock size={12} />} />
                <InfoRow label="Negative Marking" value="0.25" icon={<Info size={12} />} />
                <InfoRow label="Language" value="English, Tamil" icon={<Globe size={12} />} />
                <InfoRow label="Published On" value="Jun 10, 2024" icon={<Calendar size={12} />} />
              </div>
              <div className="mt-8 pt-8 border-t border-gray-50 flex items-center justify-between">
                 <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Created By</span>
                 <div className="flex items-center gap-2">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" className="w-6 h-6 rounded-full bg-gray-100" alt="" />
                    <span className="text-[11px] font-black text-gray-900">Admin</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, trend, icon, color, sub }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-all">
      <div className={`p-4 rounded-xl ${color} transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</h4>
        <div className="flex items-end gap-1.5">
          <span className="text-xl font-black text-gray-900 leading-none">{value}</span>
          {trend && <span className={`text-[9px] font-black ${trend.startsWith('-') ? 'text-rose-500' : 'text-green-600'}`}>{trend}</span>}
        </div>
        <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mt-1">{sub || 'vs last 30 days'}</p>
      </div>
    </div>
  );
}

function SectionScore({ section, score, color }: any) {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-[11px] font-black text-gray-700 uppercase tracking-tighter">{section}</span>
        <span className="text-[11px] font-black text-gray-900">{score}</span>
      </div>
      <div className="w-full h-1.5 bg-gray-50 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: score }}></div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, icon }: any) {
  return (
    <div className="flex justify-between items-center group py-0.5">
       <div className="flex items-center gap-2">
          <div className="text-gray-300 group-hover:text-blue-500 transition-colors">{icon}</div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
       </div>
       <span className="text-[11px] font-black text-gray-900">{value}</span>
    </div>
  );
}

function QuickActionButton({ icon, label, color }: any) {
   const styles: any = {
      blue: 'bg-blue-50 text-blue-600 border-blue-100',
      green: 'bg-green-50 text-green-600 border-green-100',
      purple: 'bg-purple-50 text-purple-600 border-purple-100',
      red: 'bg-red-50 text-red-600 border-red-100',
      gray: 'bg-gray-50 text-gray-600 border-gray-100',
   };
   return (
      <button className={`flex flex-col items-center justify-center gap-3 p-4 border rounded-2xl hover:shadow-md transition-all group bg-white ${styles[color] || styles.gray}`}>
         <div className="transition-transform group-hover:scale-110">
            {icon}
         </div>
         <span className="text-[9px] font-black uppercase tracking-widest text-center">{label}</span>
      </button>
   );
}
