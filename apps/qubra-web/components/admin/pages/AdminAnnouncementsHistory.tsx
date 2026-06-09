"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Search, Filter, ChevronDown, Download, Eye, 
  MoreVertical, ChevronLeft, ChevronRight, RotateCcw,
  Mail, Bell, Smartphone, MousePointer2, Reply,
  X, Award, Zap, Gift, AlertCircle, Info, Megaphone,
  Send, CheckCircle2, ArrowRight
} from 'lucide-react';

const history = [
  { title: 'Scholarship Program 2024', desc: 'We are excited to announce our scholar...', type: 'News', audience: 'Students', date: 'May 20, 2024 09:00 AM', status: 'Live', views: '1,230', ctr: '98.8%', icon: <Award className="text-green-500" /> },
  { title: 'New Test Series Released', desc: 'We are excited to announce the launch...', type: 'Update', audience: 'Students', date: 'May 10, 2024 09:30 AM', status: 'Expired', views: '1,180', ctr: '64.2%', icon: <Zap className="text-blue-500" /> },
  { title: 'Referral Rewards Increased', desc: 'Earn more rewards by referring your...', type: 'Promotion', audience: 'All Users', date: 'Apr 25, 2024 11:00 AM', status: 'Expired', views: '980', ctr: '58.1%', icon: <Gift className="text-purple-500" /> },
  { title: 'System Maintenance Notice', desc: 'Our platform will be under maintenance...', type: 'Alert', audience: 'All Users', date: 'May 12, 2024 10:00 AM', status: 'Expired', views: '1,200', ctr: '52.4%', icon: <Bell className="text-rose-500" /> },
  { title: 'New Study Material Added', desc: 'Check out the latest study materials...', type: 'Update', audience: 'All Users', date: 'May 08, 2024 02:15 PM', status: 'Expired', views: '1,150', ctr: '49.3%', icon: <Megaphone className="text-orange-500" /> },
  { title: 'Important: Profile Verification', desc: 'Please verify your profile to continue...', type: 'Alert', audience: 'Unverified Users', date: 'May 01, 2024 11:59 PM', status: 'Expired', views: '850', ctr: '41.7%', icon: <AlertCircle className="text-rose-500" /> },
  { title: 'Holiday Notice', desc: 'Our support team will be unavailable...', type: 'News', audience: 'All Users', date: 'Apr 28, 2024 05:00 PM', status: 'Expired', views: '760', ctr: '35.6%', icon: <Info className="text-blue-500" /> },
];

export function AdminAnnouncementsHistory() {
  const [selectedRow, setSelectedRow] = useState(history[0]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Announcement History" breadcrumbs={['Dashboard', 'Engagement', 'Announcements', 'History']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Announcement History</h2>
            <p className="text-gray-500 font-medium">View all past announcements and analyze their performance.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
            <Download className="w-4 h-4 text-gray-400" />
            Export Report
          </button>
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
            <FilterDropdown label="All Audience" />
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all">
               <Filter size={16} className="text-gray-400" />
               More Filters
            </button>
          </div>
          <button className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest">
            <RotateCcw size={16} /> Reset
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
                           <th className="px-8 py-5">Published On</th>
                           <th className="px-8 py-5 text-center">Status</th>
                           <th className="px-8 py-5">Performance</th>
                           <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {history.map((item, i) => (
                          <tr 
                            key={i} 
                            onClick={() => setSelectedRow(item)}
                            className={`hover:bg-gray-50/50 transition-colors group cursor-pointer ${selectedRow.title === item.title ? 'bg-blue-50/30' : ''}`}
                          >
                             <td className="px-8 py-5">
                                <div className={`w-4 h-4 rounded border transition-colors ${selectedRow.title === item.title ? 'bg-blue-600 border-blue-600 shadow-sm' : 'border-gray-300 group-hover:border-blue-400'}`} />
                             </td>
                             <td className="px-4 py-5">
                                <div className="flex items-center gap-3">
                                   <div className="p-2.5 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-white transition-colors shadow-sm">
                                      {item.icon}
                                   </div>
                                   <div>
                                      <p className="font-bold text-gray-900">{item.title}</p>
                                      <p className="text-[10px] text-gray-400 font-bold max-w-[180px] truncate">{item.desc}</p>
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
                             <td className="px-8 py-5">
                                <p className="font-black text-gray-900">{item.date.split(' ').slice(0,3).join(' ')}</p>
                                <p className="text-[10px] text-gray-400 font-bold">{item.date.split(' ').slice(3).join(' ')}</p>
                             </td>
                             <td className="px-8 py-5 text-center">
                                <StatusBadge status={item.status} />
                             </td>
                             <td className="px-8 py-5">
                                <div className="space-y-1">
                                   <div className="flex items-center gap-1.5 text-[10px] font-black text-gray-900">
                                      <Mail size={12} className="text-blue-500" /> {item.views}
                                   </div>
                                   <div className="flex items-center gap-1.5 text-[10px] font-black text-green-600">
                                      <MousePointer2 size={12} /> {item.ctr}
                                   </div>
                                </div>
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
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 10 of 32 announcements</p>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                    {[1, 2, 3, 4].map(p => (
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
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <button className="absolute right-6 top-6 text-gray-300 hover:text-gray-900 transition-colors">
                   <X size={20} />
                </button>
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Announcement Details</h3>
                
                <div className="flex items-center gap-4 mb-8">
                   <div className="p-4 bg-gray-50 text-gray-400 rounded-2xl shadow-sm border border-gray-100">
                      {selectedRow.icon}
                   </div>
                   <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                         <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[8px] font-black uppercase tracking-widest rounded border border-green-100">{selectedRow.type}</span>
                      </div>
                      <h4 className="text-lg font-black text-gray-900 uppercase tracking-tighter leading-tight">{selectedRow.title}</h4>
                   </div>
                </div>

                <p className="text-[11px] text-gray-500 font-medium leading-relaxed mb-8">{selectedRow.desc}</p>

                <div className="space-y-4 border-t border-gray-50 pt-8 mb-8">
                   <DetailRow label="Audience" value={selectedRow.audience} />
                   <DetailRow label="Type" value={selectedRow.type} />
                   <DetailRow label="Published On" value={selectedRow.date} />
                   <div className="flex justify-between items-center py-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Published By</span>
                      <div className="flex items-center gap-2">
                         <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" className="w-6 h-6 rounded-full bg-gray-100" alt="" />
                         <span className="text-[11px] font-black text-gray-900">Admin</span>
                      </div>
                   </div>
                   <DetailRow label="Status" value={selectedRow.status} dot={selectedRow.status === 'Live' ? 'bg-green-500' : 'bg-gray-300'} />
                   <DetailRow label="Delivery Channels" value="Email, Push, In-App" />
                </div>

                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-6">Performance Summary</h3>
                <div className="grid grid-cols-2 gap-4">
                   <MetricCard label="Sent" value="1,245" sub="100%" icon={<Send size={14} />} color="blue" />
                   <MetricCard label="Delivered" value="1,230" sub="98.8%" icon={<CheckCircle2 size={14} />} color="green" />
                   <MetricCard label="Opened" value="856" sub="69.6%" icon={<Eye size={14} />} color="orange" />
                   <MetricCard label="Clicked" value="342" sub="27.8%" icon={<MousePointer2 size={14} />} color="purple" />
                   <MetricCard label="Replied" value="48" sub="3.9%" icon={<Reply size={14} />} color="blue" />
                </div>

                <button className="w-full mt-8 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100">
                   View Full Analytics <ArrowRight size={14} />
                </button>
             </div>
          </div>
        </div>
      </main>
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
    'Live': 'bg-green-50 text-green-600 border-green-100',
    'Expired': 'bg-gray-50 text-gray-400 border-gray-200',
    'Scheduled': 'bg-orange-50 text-orange-600 border-orange-100',
  };
  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${styles[status]}`}>
      {status}
    </span>
  );
}

function DetailRow({ label, value, dot }: any) {
   return (
      <div className="flex justify-between items-start py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <div className="flex items-center gap-2 text-right">
            {dot && <div className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
            <span className="text-[11px] font-black uppercase tracking-tighter text-gray-900 leading-tight max-w-[160px]">{value}</span>
         </div>
      </div>
   );
}

function MetricCard({ label, value, sub, icon, color }: any) {
   const styles: any = {
      blue: 'bg-blue-50 text-blue-600 border-blue-100',
      green: 'bg-green-50 text-green-600 border-green-100',
      orange: 'bg-orange-50 text-orange-600 border-orange-100',
      purple: 'bg-purple-50 text-purple-600 border-purple-100',
   };
   return (
      <div className={`p-4 rounded-2xl border transition-all ${styles[color]}`}>
         <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 bg-white rounded-lg shadow-sm">
               {icon}
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
         </div>
         <p className="text-lg font-black leading-none mb-1">{value}</p>
         <p className="text-[9px] font-bold opacity-60 uppercase">{sub}</p>
      </div>
   )
}
