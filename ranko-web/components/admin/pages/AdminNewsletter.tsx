"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Plus, Settings, Search, ChevronDown, Filter,
  MoreVertical, ChevronLeft, ChevronRight,
  Send, Users, Eye, MousePointer2, TrendingUp,
  Mail, FileText, Clock, Archive, ArrowRight,
  Headphones, Edit3, Image as ImageIcon
} from 'lucide-react';

const newsletters = [
  { title: 'Scholarship Program 2024', sub: 'Announcing our new scholarship program for talented students.', status: 'Sent', recipients: '2,845', open: '45.2%', openTrend: '+5.6%', click: '12.4%', clickTrend: '+2.3%', date: 'May 20, 2024 09:00 AM', color: 'bg-blue-600' },
  { title: 'New Test Series Released', sub: 'Check out our latest test series for better preparation.', status: 'Sent', recipients: '2,812', open: '38.7%', openTrend: '+3.2%', click: '9.6%', clickTrend: '+1.8%', date: 'May 10, 2024 09:30 AM', color: 'bg-indigo-600' },
  { title: 'New Study Materials Added', sub: 'Fresh study materials added for multiple courses.', status: 'Sent', recipients: '2,790', open: '41.1%', openTrend: '+4.1%', click: '10.7%', clickTrend: '+1.9%', date: 'Apr 28, 2024 10:00 AM', color: 'bg-emerald-600' },
  { title: 'Refer & Earn Rewards', sub: 'Refer your friends and earn exciting rewards.', status: 'Draft', recipients: '—', open: '—', click: '—', date: '—', color: 'bg-purple-600' },
  { title: 'System Maintenance Update', sub: 'Important information about our upcoming maintenance.', status: 'Scheduled', recipients: '2,845', open: '—', click: '—', date: 'May 25, 2024 11:00 AM', color: 'bg-orange-600' },
  { title: 'Upcoming Webinar Invitation', sub: 'Join our expert webinar on exam strategies.', status: 'Archived', recipients: '2,650', open: '33.6%', click: '8.2%', date: 'Apr 15, 2024 03:00 PM', color: 'bg-rose-600' },
  { title: 'Happy Holidays!', sub: 'Wishing you a happy and safe holiday season.', status: 'Archived', recipients: '2,700', open: '29.8%', click: '7.1%', date: 'Dec 24, 2023 09:00 AM', color: 'bg-blue-500' },
];

export function AdminNewsletter() {
  const [activeTab, setActiveTab] = useState('All Newsletters');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Newsletter" breadcrumbs={['Dashboard', 'Engagement', 'Newsletter']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Newsletter</h2>
            <p className="text-gray-500 font-medium">Create, manage, and send newsletters to keep your audience informed.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Settings className="w-4 h-4 text-gray-400" />
                Newsletter Settings
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Plus className="w-4 h-4" />
                Create Newsletter
             </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-8 px-2 overflow-x-auto custom-scrollbar whitespace-nowrap">
          {['All Newsletters', 'Sent', 'Drafts', 'Scheduled', 'Archived'].map(tab => (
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
        <div className="grid grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Sent" value="18" sub="Newsletters" icon={<Send className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Total Subscribers" value="2,845" sub="+12.5% this month" icon={<Users className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Open Rate" value="42.6%" sub="+6.3% vs last month" icon={<Eye className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Click Rate" value="11.8%" sub="+2.1% vs last month" icon={<MousePointer2 className="text-purple-600" />} color="bg-purple-50" />
        </div>

        {/* Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search newsletters..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            <FilterDropdown label="All Status" />
            <FilterDropdown label="All Time" />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all ml-4">
            <Filter className="w-4 h-4 text-gray-400" />
            Filters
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
                      <th className="px-8 py-5">Newsletter</th>
                      <th className="px-8 py-5 text-center">Status</th>
                      <th className="px-8 py-5">Recipients</th>
                      <th className="px-8 py-5">Open Rate</th>
                      <th className="px-8 py-5">Click Rate</th>
                      <th className="px-8 py-5">Sent On</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {newsletters.map((item, i) => (
                      <tr key={i} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                             <div className={`w-14 h-14 rounded-xl ${item.color} flex items-center justify-center shrink-0 shadow-sm border border-white/20 relative overflow-hidden`}>
                                <ImageIcon size={20} className="text-white/40" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                             </div>
                             <div>
                                <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{item.title}</p>
                                <p className="text-[10px] text-gray-400 font-bold max-w-[200px] truncate">{item.sub}</p>
                             </div>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-center">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-8 py-5">
                          <p className="font-black text-gray-900">{item.recipients}</p>
                          {item.recipients !== '—' && <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">100%</p>}
                        </td>
                        <td className="px-8 py-5">
                          <p className="font-black text-gray-900">{item.open}</p>
                          {item.openTrend && <p className="text-[9px] text-green-600 font-black flex items-center gap-0.5">
                             <TrendingUp size={10} /> {item.openTrend}
                          </p>}
                        </td>
                        <td className="px-8 py-5">
                          <p className="font-black text-gray-900">{item.click}</p>
                          {item.clickTrend && <p className="text-[9px] text-green-600 font-black flex items-center gap-0.5">
                             <TrendingUp size={10} /> {item.clickTrend}
                          </p>}
                        </td>
                        <td className="px-8 py-5">
                          {item.date !== '—' ? (
                             <>
                                <p className="font-black text-gray-900">{item.date.split(' ').slice(0,3).join(' ')}</p>
                                <p className="text-[10px] text-gray-400 font-bold">{item.date.split(' ').slice(3).join(' ')}</p>
                             </>
                          ) : (
                             <p className="font-black text-gray-300 uppercase tracking-widest">—</p>
                          )}
                        </td>
                        <td className="px-8 py-5 text-right">
                           <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              {item.status === 'Draft' || item.status === 'Scheduled' ? (
                                 <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Edit3 size={16} /></button>
                              ) : (
                                 <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Eye size={16} /></button>
                              )}
                              <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"><MoreVertical size={16} /></button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 7 of 24 newsletters</p>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                  {[1, 2, 3].map(p => (
                    <button key={p} className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold text-xs ${p === 1 ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>{p}</button>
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
          <div className="w-96 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Newsletter Overview</h3>
                   <select className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border-none">
                      <option>This Month</option>
                   </select>
                </div>
                <div className="space-y-6">
                   <OverviewMetric icon={<Send size={14} />} label="Sent" value="3" trend="+50%" color="text-blue-600" bg="bg-blue-50" />
                   <OverviewMetric icon={<FileText size={14} />} label="Drafts" value="2" trend="No change" color="text-orange-600" bg="bg-orange-50" />
                   <OverviewMetric icon={<Clock size={14} />} label="Scheduled" value="1" trend="+100%" color="text-purple-600" bg="bg-purple-50" />
                   <OverviewMetric icon={<Archive size={14} />} label="Archived" value="12" trend="+20%" color="text-gray-600" bg="bg-gray-50" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Top Performing Newsletter</h3>
                <div className="rounded-2xl overflow-hidden mb-6 relative group aspect-[16/9] bg-blue-600">
                   <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                   <div className="absolute inset-0 flex flex-col justify-end p-6 bg-gradient-to-t from-black/60 to-transparent">
                      <span className="px-2 py-0.5 bg-green-500 text-white text-[8px] font-black uppercase tracking-widest rounded w-fit mb-2">Sent</span>
                      <h4 className="text-white font-black uppercase tracking-tighter leading-tight">Scholarship Program 2024</h4>
                   </div>
                </div>
                <div className="space-y-4">
                   <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">Sent on May 20, 2024</p>
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Open Rate</p>
                         <p className="text-xl font-black text-gray-900">45.2%</p>
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Click Rate</p>
                         <p className="text-xl font-black text-gray-900">12.4%</p>
                      </div>
                   </div>
                </div>
                <button className="w-full mt-8 py-3 bg-blue-50 border border-blue-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                   <BarChart2 size={14} /> View Report
                </button>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                <div className="relative z-10">
                   <div className="p-3 bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 rounded-xl w-fit mb-4 transition-all">
                      <Headphones size={20} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-2">Need Help?</h3>
                   <p className="text-[11px] text-gray-400 font-medium leading-relaxed mb-6">Learn more about newsletters and best practices.</p>
                   <button className="w-full py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs font-black text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                      Visit Help Center <ArrowRight size={14} />
                   </button>
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, sub, icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 group hover:shadow-md transition-all">
      <div className={`p-4 rounded-xl ${color} transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</h4>
        <div className="flex items-end gap-1.5">
          <span className="text-2xl font-black text-gray-900 leading-none">{value}</span>
        </div>
        <p className={`text-[10px] font-black uppercase tracking-widest mt-1 leading-none ${sub.includes('+') ? 'text-green-600' : 'text-gray-400'}`}>{sub}</p>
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
    'Sent': 'bg-green-50 text-green-600 border-green-100',
    'Draft': 'bg-gray-50 text-gray-400 border-gray-200',
    'Scheduled': 'bg-orange-50 text-orange-600 border-orange-100',
    'Archived': 'bg-rose-50 text-rose-600 border-rose-100',
  };
  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${styles[status]}`}>
      {status}
    </span>
  );
}

function OverviewMetric({ icon, label, value, trend, color, bg }: any) {
   return (
      <div className="flex items-center justify-between group">
         <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${bg} ${color} transition-transform group-hover:scale-110 shadow-sm border border-white`}>
               {icon}
            </div>
            <div>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{label}</p>
               <p className="text-lg font-black text-gray-900 leading-none">{value}</p>
            </div>
         </div>
         <div className="text-right">
            <p className={`text-[9px] font-black uppercase tracking-widest ${trend.includes('+') ? 'text-green-600' : 'text-gray-400'}`}>{trend}</p>
            <p className="text-[8px] text-gray-300 font-bold uppercase">vs last month</p>
         </div>
      </div>
   );
}

function BarChart2({ size, className }: { size: number, className?: string }) {
   return (
     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
   );
 }
