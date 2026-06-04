"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Search, Filter, ChevronDown, Plus, Megaphone, 
  CheckCircle2, Clock, AlertCircle, RotateCcw, 
  Eye, Edit3, MoreVertical, ChevronLeft, ChevronRight,
  PlusCircle, Layout, History, Mail, ArrowRight,
  TrendingUp, TrendingDown, Bell, Zap, Info, Gift, Award, BookOpen
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';

const announcements = [
  { title: 'System Maintenance Notice', desc: 'Our platform will be under maintenance on...', type: 'Alert', audience: 'All Users', status: 'Published', date: 'May 12, 2024 10:00 AM', icon: <Bell className="text-blue-500" /> },
  { title: 'New Test Series Released', desc: 'We are excited to announce the launch of...', type: 'Update', audience: 'Students', status: 'Published', date: 'May 10, 2024 09:30 AM', icon: <Zap className="text-blue-500" /> },
  { title: 'Scholarship Program 2024', desc: 'Apply now for our scholarship program...', type: 'News', audience: 'Students', status: 'Scheduled', date: 'May 20, 2024 09:00 AM', icon: <Award className="text-green-500" /> },
  { title: 'New Study Material Added', desc: 'Check out the latest study materials...', type: 'Update', audience: 'All Users', status: 'Published', date: 'May 08, 2024 02:15 PM', icon: <BookOpen className="text-orange-500" /> },
  { title: 'Referral Rewards Increased', desc: 'Earn more rewards by referring your friends...', type: 'Promotion', audience: 'All Users', status: 'Scheduled', date: 'May 25, 2024 11:00 AM', icon: <Gift className="text-purple-500" /> },
  { title: 'Important: Profile Verification', desc: 'Please verify your profile to continue...', type: 'Alert', audience: 'Unverified Users', status: 'Expired', date: 'May 01, 2024 11:59 PM', icon: <AlertCircle className="text-orange-500" /> },
  { title: 'User Feedback Survey', desc: 'We value your feedback! Please take a few...', type: 'News', audience: 'All Users', status: 'Expired', date: 'Apr 28, 2024 05:00 PM', icon: <Info className="text-blue-500" /> },
];

const summaryData = [
  { name: 'Published', value: 12, color: '#10B981' },
  { name: 'Scheduled', value: 5, color: '#F59E0B' },
  { name: 'Expired', value: 7, color: '#F43F5E' },
];

export function AdminAnnouncements() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Announcements" breadcrumbs={['Dashboard', 'Engagement', 'Announcements']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Announcements</h2>
            <p className="text-gray-500 font-medium">Create, manage, and publish announcements for your users.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-200">
            <Plus className="w-4 h-4" />
            Create Announcement
          </button>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Announcements" value="24" trend="+9.1%" icon={<Megaphone className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Active Announcements" value="12" trend="+14.3%" icon={<CheckCircle2 className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Scheduled" value="5" trend="+25.0%" icon={<Clock className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Expired" value="7" trend="-12.5%" trendDown icon={<RotateCcw className="text-rose-600" />} color="bg-rose-50" />
        </div>

        {/* Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search announcements..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            <FilterDropdown label="All Status" />
            <FilterDropdown label="All Type" />
            <FilterDropdown label="All Audiences" />
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all">
               <Filter size={16} className="text-gray-400" />
               Filters
            </button>
          </div>
          <button className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
            <RotateCcw size={18} />
          </button>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
            {/* Table */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-[10px] text-gray-400 uppercase tracking-widest font-black bg-gray-50/30 border-b border-gray-50">
                    <tr>
                      <th className="px-8 py-5 w-10">
                         <div className="w-4 h-4 rounded border border-gray-300" />
                      </th>
                      <th className="px-4 py-5">Announcement</th>
                      <th className="px-8 py-5">Type</th>
                      <th className="px-8 py-5">Audience</th>
                      <th className="px-8 py-5 text-center">Status</th>
                      <th className="px-8 py-5">Published / Scheduled</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {announcements.map((item, i) => (
                      <tr key={i} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="px-8 py-5">
                           <div className="w-4 h-4 rounded border border-gray-300 group-hover:border-blue-400 transition-colors" />
                        </td>
                        <td className="px-4 py-5">
                          <div className="flex items-center gap-3">
                             <div className="p-2.5 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-blue-50 transition-colors">
                                {item.icon}
                             </div>
                             <div>
                                <p className="font-bold text-gray-900">{item.title}</p>
                                <p className="text-[10px] text-gray-400 font-bold max-w-[200px] truncate">{item.desc}</p>
                             </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                             item.type === 'Alert' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                             item.type === 'Update' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                             item.type === 'News' ? 'bg-green-50 text-green-600 border border-green-100' :
                             'bg-purple-50 text-purple-600 border border-purple-100'
                          }`}>{item.type}</span>
                        </td>
                        <td className="px-8 py-5 font-bold text-gray-600">{item.audience}</td>
                        <td className="px-8 py-5 text-center">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-8 py-5">
                          <p className="font-black text-gray-900">{item.date.split(' ').slice(0,3).join(' ')}</p>
                          <p className="text-[10px] text-gray-400 font-bold">{item.date.split(' ').slice(3).join(' ')}</p>
                        </td>
                        <td className="px-8 py-5 text-right">
                           <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Eye size={16} /></button>
                              <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"><MoreVertical size={16} /></button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 7 of 24 announcements</p>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                  <button className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold text-xs bg-blue-600 text-white shadow-md`}>1</button>
                  <button className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold text-xs text-gray-500 hover:bg-gray-50`}>2</button>
                  <button className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold text-xs text-gray-500 hover:bg-gray-50`}>3</button>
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
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Announcement Summary</h3>
                <div className="flex items-center gap-6">
                   <div className="h-32 w-32 relative shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                            <Pie
                               data={summaryData}
                               innerRadius={35}
                               outerRadius={50}
                               paddingAngle={5}
                               dataKey="value"
                               stroke="none"
                            >
                               {summaryData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                               ))}
                            </Pie>
                         </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className="text-lg font-black text-gray-900 leading-none">24</span>
                         <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Total</span>
                      </div>
                   </div>
                   <div className="flex-1 space-y-3">
                      {summaryData.map(item => (
                         <div key={item.name} className="flex justify-between items-center group">
                            <div className="flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                               <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{item.name}</span>
                            </div>
                            <span className="text-[10px] font-black text-gray-900">{item.value} ({Math.round(item.value/24*100)}%)</span>
                         </div>
                      ))}
                   </div>
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Quick Actions</h3>
                <div className="space-y-3">
                   <QuickAction icon={<PlusCircle size={14} />} label="Create Announcement" sub="Publish a new announcement" />
                   <QuickAction icon={<Layout size={14} />} label="Manage Templates" sub="Use pre-built announcement templates" />
                   <QuickAction icon={<History size={14} />} label="View Announcement History" sub="Track all past announcements" />
                   <QuickAction icon={<Mail size={14} />} label="Newsletter Campaigns" sub="Send newsletter to your users" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-6 flex items-center gap-2">
                   <Info size={18} className="text-blue-600" />
                   Help & Tips
                </h3>
                <ul className="space-y-4">
                   <HelpTip text="Use announcements to share important updates with your users." />
                   <HelpTip text="You can target specific user groups for better engagement." />
                   <HelpTip text="Scheduled announcements will be published automatically." />
                </ul>
                <button className="w-full mt-8 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                   View Help Center <ArrowRight size={14} />
                </button>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, trend, icon, color, trendDown }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-all">
      <div className={`p-4 rounded-xl ${color} transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</h4>
        <div className="flex items-end gap-1.5">
          <span className="text-xl font-black text-gray-900 leading-none">{value}</span>
          <span className={`text-[9px] font-black ${trendDown ? 'text-rose-500' : 'text-green-600'}`}>{trend}</span>
        </div>
        <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mt-1">vs last 30 days</p>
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

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    'Published': 'bg-green-50 text-green-600 border-green-100',
    'Scheduled': 'bg-orange-50 text-orange-600 border-orange-100',
    'Expired': 'bg-gray-50 text-gray-400 border-gray-200',
  };
  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${styles[status]}`}>
      {status}
    </span>
  );
}

function QuickAction({ icon, label, sub }: any) {
   return (
     <button className="w-full flex items-center justify-between p-3.5 bg-white border border-gray-50 rounded-2xl hover:border-blue-100 hover:shadow-sm transition-all group text-left">
        <div className="flex items-center gap-3">
           <div className="p-2 bg-gray-50 rounded-lg group-hover:scale-110 transition-transform">
              {icon}
           </div>
           <div>
              <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none mb-1">{label}</p>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter leading-tight truncate max-w-[140px]">{sub}</p>
           </div>
        </div>
        <ChevronRight size={14} className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
     </button>
   );
 }

 function HelpTip({ text }: { text: string }) {
    return (
       <li className="flex gap-3">
          <div className="w-1 h-1 rounded-full bg-blue-600 mt-2 shrink-0" />
          <p className="text-[11px] text-gray-500 font-medium leading-relaxed">{text}</p>
       </li>
    )
 }
