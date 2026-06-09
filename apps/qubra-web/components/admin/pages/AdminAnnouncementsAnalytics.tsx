"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Calendar, Download, Share2, Eye, TrendingUp, 
  Send, CheckCircle2, MousePointer2, Reply,
  ArrowRight, Mail, Bell, Smartphone, PieChart as PieChartIcon,
  Info, Award, Zap, Gift, AlertCircle, BookOpen, Clock, ChevronDown
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';

const engagementData = [
  { name: 'May 14', sent: 600, opened: 400, clicked: 150 },
  { name: 'May 15', sent: 800, opened: 550, clicked: 200 },
  { name: 'May 16', sent: 950, opened: 650, clicked: 250 },
  { name: 'May 17', sent: 1245, opened: 856, clicked: 342 },
  { name: 'May 18', sent: 1180, opened: 820, clicked: 310 },
  { name: 'May 19', sent: 1050, opened: 750, clicked: 280 },
  { name: 'May 20', sent: 900, opened: 600, clicked: 220 },
];

const channelData = [
  { name: 'Email', value: 62.1, count: 773, color: '#6366F1' },
  { name: 'Push Notification', value: 24.5, count: 305, color: '#10B981' },
  { name: 'In-App', value: 11.2, count: 140, color: '#3B82F6' },
  { name: 'Other', value: 2.2, count: 27, color: '#F59E0B' },
];

const audienceData = [
  { name: 'Active Students', value: 1020, color: '#6366F1' },
  { name: 'Inactive Students', value: 180, color: '#10B981' },
  { name: 'Others', value: 45, color: '#F59E0B' },
];

const topPerformers = [
  { name: 'Scholarship Program 2024', type: 'News', sent: '1,245', open: '69.6%', click: '27.8%', replies: '48' },
  { name: 'New Test Series Released', type: 'Update', sent: '1,180', open: '64.2%', click: '24.6%', replies: '36' },
  { name: 'Referral Rewards Increased', type: 'Promotion', sent: '980', open: '58.1%', click: '22.3%', replies: '28' },
  { name: 'System Maintenance Notice', type: 'Alert', sent: '1,200', open: '52.4%', click: '18.7%', replies: '12' },
  { name: 'New Study Material Added', type: 'Update', sent: '1,150', open: '49.3%', click: '16.5%', replies: '10' },
];

export function AdminAnnouncementsAnalytics() {
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Announcement Analytics" breadcrumbs={['Dashboard', 'Engagement', 'Announcements', 'Analytics']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Announcement Analytics</h2>
            <p className="text-gray-500 font-medium">Track the performance and engagement of your announcements.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Calendar className="w-4 h-4 text-gray-400" />
                May 14 - May 20, 2024
                <ChevronDown className="w-4 h-4 text-gray-400" />
             </button>
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Download className="w-4 h-4 text-gray-400" />
                Export
             </button>
             <button className="p-2.5 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-gray-900 transition-all shadow-sm">
                <Share2 size={18} />
             </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-8 px-2 overflow-x-auto custom-scrollbar whitespace-nowrap">
          {['Overview', 'Delivery', 'Engagement', 'Audience', 'Channels', 'Comparison'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-sm font-bold transition-all relative ${activeTab === tab ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              {tab}
              {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
            </button>
          ))}
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-5 gap-6 mb-8">
          <StatCard title="Total Sent" value="1,245" sub="100% of recipients" icon={<Send className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Delivered" value="1,230" sub="98.8% delivery rate" icon={<CheckCircle2 className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Opened" value="856" sub="69.6% open rate" icon={<Eye className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Clicked" value="342" sub="27.8% click rate" icon={<MousePointer2 className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Replied" value="48" sub="3.9% reply rate" icon={<Reply className="text-blue-600" />} color="bg-blue-50" />
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             <div className="grid grid-cols-2 gap-8">
                {/* Engagement Over Time */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <div className="flex justify-between items-center mb-8">
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Engagement Over Time</h3>
                      <select className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border-none focus:ring-0">
                         <option>Daily</option>
                      </select>
                   </div>
                   <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                         <LineChart data={engagementData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }} />
                            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                            <Line type="monotone" name="Sent" dataKey="sent" stroke="#6366F1" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                            <Line type="monotone" name="Opened" dataKey="opened" stroke="#10B981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                            <Line type="monotone" name="Clicked" dataKey="clicked" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                         </LineChart>
                      </ResponsiveContainer>
                   </div>
                </div>

                {/* Engagement Funnel */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Engagement Funnel</h3>
                   <div className="flex-1 flex flex-col justify-center gap-2">
                      <FunnelStep label="Sent" value="1,245" width="100%" color="bg-indigo-500" rate="98.8%" rateLabel="Delivery Rate" />
                      <FunnelStep label="Delivered" value="1,230" width="90%" color="bg-blue-500" rate="69.6%" rateLabel="Open Rate" />
                      <FunnelStep label="Opened" value="856" width="75%" color="bg-emerald-500" rate="27.8%" rateLabel="Click Rate" />
                      <FunnelStep label="Clicked" value="342" width="60%" color="bg-amber-500" rate="3.9%" rateLabel="Reply Rate" />
                      <FunnelStep label="Replied" value="48" width="45%" color="bg-indigo-400" />
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-8">
                {/* Top Performing Announcements */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                   <div className="px-8 py-6 border-b border-gray-50 bg-white">
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Top Performing Announcements</h3>
                   </div>
                   <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                         <thead className="text-[9px] text-gray-400 uppercase tracking-widest font-black bg-gray-50/30 border-b border-gray-50">
                            <tr>
                               <th className="px-6 py-4">Announcement</th>
                               <th className="px-6 py-4">Type</th>
                               <th className="px-6 py-4">Sent</th>
                               <th className="px-6 py-4">Open Rate</th>
                               <th className="px-6 py-4">Click Rate</th>
                               <th className="px-6 py-4">Replies</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-50">
                            {topPerformers.map((item, i) => (
                               <tr key={i} className="hover:bg-gray-50/50 transition-colors group">
                                  <td className="px-6 py-4">
                                     <p className="text-[11px] font-black text-gray-900 truncate max-w-[120px]">{item.name}</p>
                                  </td>
                                  <td className="px-6 py-4">
                                     <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                                        item.type === 'News' ? 'bg-green-50 text-green-600' :
                                        item.type === 'Update' ? 'bg-blue-50 text-blue-600' :
                                        item.type === 'Alert' ? 'bg-rose-50 text-rose-600' :
                                        'bg-purple-50 text-purple-600'
                                     }`}>{item.type}</span>
                                  </td>
                                  <td className="px-6 py-4 font-black text-gray-700">{item.sent}</td>
                                  <td className="px-6 py-4 font-black text-green-600">{item.open}</td>
                                  <td className="px-6 py-4 font-black text-blue-600">{item.click}</td>
                                  <td className="px-6 py-4 font-black text-gray-500">{item.replies}</td>
                               </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                   <div className="p-4 border-t border-gray-50 bg-white text-center">
                      <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center justify-center gap-1 mx-auto">
                         View all announcements <ArrowRight size={12} />
                      </button>
                   </div>
                </div>

                {/* Engagement by Channel */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Engagement by Channel</h3>
                   <div className="flex items-center gap-8 mb-8">
                      <div className="h-48 w-48 relative shrink-0">
                         <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                               <Pie
                                  data={channelData}
                                  innerRadius={55}
                                  outerRadius={75}
                                  paddingAngle={5}
                                  dataKey="value"
                                  stroke="none"
                               >
                                  {channelData.map((entry, index) => (
                                     <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))}
                               </Pie>
                            </PieChart>
                         </ResponsiveContainer>
                         <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xl font-black text-gray-900 leading-none">1,245</span>
                            <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Total Sent</span>
                         </div>
                      </div>
                      <div className="flex-1 space-y-3">
                         {channelData.map(item => (
                            <div key={item.name} className="flex justify-between items-center group">
                               <div className="flex items-center gap-2">
                                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.name}</span>
                               </div>
                               <div className="text-right">
                                  <p className="text-[11px] font-black text-gray-900">{item.value}%</p>
                                  <p className="text-[9px] text-gray-300 font-bold uppercase">({item.count})</p>
                               </div>
                            </div>
                         ))}
                      </div>
                   </div>
                   <button className="w-full mt-auto py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                      View channel performance <ArrowRight size={14} />
                   </button>
                </div>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Announcement Details</h3>
                   <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[8px] font-black uppercase tracking-widest rounded-lg border border-green-100 flex items-center gap-1">
                      <div className="w-1 h-1 rounded-full bg-green-500" /> Live
                   </span>
                </div>
                <div className="space-y-4">
                   <SidebarDetail label="Title" value="Scholarship Program 2024" />
                   <SidebarDetail label="Type" value="News" />
                   <SidebarDetail label="Audience" value="Students" />
                   <SidebarDetail label="Published On" value="May 20, 2024 09:00 AM (IST)" />
                   <div className="flex justify-between items-center py-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Created By</span>
                      <div className="flex items-center gap-2">
                         <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" className="w-6 h-6 rounded-full bg-gray-100" alt="" />
                         <span className="text-[11px] font-black text-gray-900">Admin</span>
                      </div>
                   </div>
                </div>
                <button className="w-full mt-8 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                   <Eye size={14} /> View Announcement
                </button>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Audience Breakdown</h3>
                <div className="h-48 w-full mb-8 relative">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                         <Pie
                            data={audienceData}
                            innerRadius={55}
                            outerRadius={75}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                         >
                            {audienceData.map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                         </Pie>
                      </PieChart>
                   </ResponsiveContainer>
                   <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xl font-black text-gray-900 leading-none">1,245</span>
                      <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Total Recipients</span>
                   </div>
                </div>
                <div className="space-y-3">
                   {audienceData.map(item => (
                      <div key={item.name} className="flex justify-between items-center group">
                         <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.name}</span>
                         </div>
                         <div className="text-right">
                            <p className="text-[10px] font-black text-gray-900">{item.value.toLocaleString()} <span className="text-[9px] text-gray-300 font-bold uppercase ml-1">({Math.round(item.value/1245*100)}%)</span></p>
                         </div>
                      </div>
                   ))}
                </div>
                <button className="w-full mt-8 py-3 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                   View Audience Details <ArrowRight size={14} className="text-gray-300" />
                </button>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Insights</h3>
                <div className="space-y-6">
                   <InsightItem icon={<TrendingUp size={16} />} title="Your open rate is 12.4% higher" sub="compared to last week." color="green" />
                   <InsightItem icon={<MousePointer2 size={16} />} title="Email channel is performing the best" sub="with 62.1% of total engagement." color="blue" />
                   <InsightItem icon={<Clock size={16} />} title="Send time between 9 AM - 11 AM" sub="gets the highest open rate." color="orange" />
                </div>
                <button className="w-full mt-8 py-3 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                   View all insights <ArrowRight size={14} />
                </button>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, sub, icon, color }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-all">
      <div className={`p-4 rounded-xl ${color} transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</h4>
        <div className="flex items-end gap-1.5">
          <span className="text-xl font-black text-gray-900 leading-none">{value}</span>
        </div>
        <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mt-1 leading-none">{sub}</p>
      </div>
    </div>
  );
}

function SidebarDetail({ label, value }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
         <span className="text-[11px] font-black uppercase tracking-tighter text-gray-900 leading-tight max-w-[140px] text-right">{value}</span>
      </div>
   );
}

function FunnelStep({ label, value, width, color, rate, rateLabel }: any) {
   return (
      <div className="relative group">
         <div className="flex items-center gap-4 mb-1">
            <div className="flex-1 h-12 relative flex items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50/30">
               <div className={`absolute left-0 top-0 bottom-0 ${color} opacity-20 transition-all group-hover:opacity-30`} style={{ width }} />
               <div className="relative z-10 flex items-center justify-between w-full px-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-gray-900 transition-colors">{label}</span>
                  <span className="text-sm font-black text-gray-900">{value}</span>
               </div>
            </div>
            {rate && (
               <div className="w-32 shrink-0">
                  <p className="text-[11px] font-black text-gray-900">{rate}</p>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none">{rateLabel}</p>
               </div>
            )}
         </div>
      </div>
   )
}

function InsightItem({ icon, title, sub, color }: any) {
   const styles: any = {
      green: 'bg-green-50 text-green-600',
      blue: 'bg-blue-50 text-blue-600',
      orange: 'bg-orange-50 text-orange-600',
   };
   return (
      <div className="flex items-start gap-4 group">
         <div className={`p-2.5 rounded-xl ${styles[color]} group-hover:scale-110 transition-transform shadow-sm`}>
            {icon}
         </div>
         <div>
            <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter leading-tight mb-1">{title}</p>
            <p className="text-[10px] text-gray-400 font-bold leading-relaxed">{sub}</p>
         </div>
      </div>
   )
}
