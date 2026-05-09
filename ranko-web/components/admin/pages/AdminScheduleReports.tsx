"use client";

import React from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Search, Filter, ChevronDown, Plus, FileText, 
  Users, Calendar, Clock, Edit3, MoreVertical,
  Play, Pause, ChevronLeft, ChevronRight, Download,
  CheckCircle2, AlertCircle, XCircle, Info, Headphones, ArrowRight
} from 'lucide-react';

const scheduledReports = [
  { name: 'Category Performance Overview', type: 'Tabular', schedule: 'Weekly', time: 'Mon at 09:00 AM', recipients: '3 users', next: 'May 13, 2024 09:00 AM', status: 'Active' },
  { name: 'Top Performers Report', type: 'Excel', schedule: 'Weekly', time: 'Mon at 10:00 AM', recipients: '5 users', next: 'May 13, 2024 10:00 AM', status: 'Active' },
  { name: 'User Activity Report', type: 'Excel', schedule: 'Daily', time: 'Every day at 08:00 AM', recipients: '2 users', next: 'May 12, 2024 08:00 AM', status: 'Active' },
  { name: 'Overall Analytics Report', type: 'PDF', schedule: 'Weekly', time: 'Sun at 11:00 PM', recipients: '4 users', next: 'May 12, 2024 11:00 PM', status: 'Active' },
  { name: 'Performance Summary', type: 'PDF', schedule: 'Monthly', time: '1st of month at 09:00 AM', recipients: '3 users', next: 'Jun 01, 2024 09:00 AM', status: 'Active' },
  { name: 'Test Performance Report', type: 'PDF', schedule: 'Weekly', time: 'Tue at 09:00 AM', recipients: '3 users', next: 'May 14, 2024 09:00 AM', status: 'Paused' },
  { name: 'Subject Wise Analysis', type: 'Excel', schedule: 'Monthly', time: '1st of month at 10:00 AM', recipients: '2 users', next: 'Jun 01, 2024 10:00 AM', status: 'Active' },
  { name: 'Monthly Analytics Report', type: 'Excel', schedule: 'Monthly', time: 'Last day at 08:00 PM', recipients: '6 users', next: 'May 31, 2024 08:00 PM', status: 'Active' },
  { name: 'Course Completion Report', type: 'PDF', schedule: 'Weekly', time: 'Fri at 06:00 PM', recipients: '4 users', next: 'May 17, 2024 06:00 PM', status: 'Cancelled' },
  { name: 'Quarterly Summary Report', type: 'PDF', schedule: 'Quarterly', time: '1st day of quarter at 09:00 AM', recipients: '3 users', next: 'Jul 01, 2024 09:00 AM', status: 'Active' },
];

export function AdminScheduleReports() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Scheduled Reports" breadcrumbs={['Dashboard', 'Analytics', 'Reports', 'Scheduled Reports']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Scheduled Reports</h2>
            <p className="text-gray-500 font-medium">View and manage all your scheduled reports.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-200">
            <Plus className="w-4 h-4" />
            Schedule New Report
          </button>
        </div>

        {/* Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search reports..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            <FilterDropdown label="All Status" />
            <FilterDropdown label="All Report Types" />
            <FilterDropdown label="All Delivery Methods" />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all ml-4">
            <Filter className="w-4 h-4" />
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
                      <th className="px-8 py-5">Report Name</th>
                      <th className="px-8 py-5">Type</th>
                      <th className="px-8 py-5">Schedule</th>
                      <th className="px-8 py-5">Recipients</th>
                      <th className="px-8 py-5">Next Delivery</th>
                      <th className="px-8 py-5 text-center">Status</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {scheduledReports.map((report, i) => (
                      <tr key={i} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                             <div className={`p-2 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors`}>
                                <FileText size={16} />
                             </div>
                             <div>
                                <p className="font-bold text-gray-900">{report.name}</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{report.type} Report</p>
                             </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${report.type === 'PDF' ? 'bg-rose-50 text-rose-600 border border-rose-100' : report.type === 'Excel' ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>{report.type}</span>
                        </td>
                        <td className="px-8 py-5">
                          <p className="font-black text-gray-900">{report.schedule}</p>
                          <p className="text-[10px] text-gray-400 font-bold leading-none mt-1">{report.time}</p>
                        </td>
                        <td className="px-8 py-5 font-bold text-gray-600">{report.recipients}</td>
                        <td className="px-8 py-5">
                          <p className="font-black text-gray-900">{report.next.split(' ')[0]} {report.next.split(' ')[1]}, {report.next.split(' ')[2]}</p>
                          <p className="text-[10px] text-gray-400 font-bold">{report.next.split(' ')[3]} {report.next.split(' ')[4]} (IST)</p>
                        </td>
                        <td className="px-8 py-5 text-center">
                          <StatusBadge status={report.status} />
                        </td>
                        <td className="px-8 py-5 text-right">
                           <div className="flex items-center justify-end gap-2">
                              {report.status === 'Paused' ? (
                                 <button className="p-2 text-gray-300 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all"><Play size={16} /></button>
                              ) : report.status === 'Active' ? (
                                 <button className="p-2 text-gray-300 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all"><Pause size={16} /></button>
                              ) : null}
                              <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Edit3 size={16} /></button>
                              <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"><MoreVertical size={16} /></button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 10 of 24 reports</p>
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

            {/* Recently Delivered Reports */}
            <div className="space-y-6">
               <div className="flex justify-between items-center px-2">
                  <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Recently Delivered Reports</h3>
                  <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All</button>
               </div>
               <div className="grid grid-cols-4 gap-6">
                  <DeliveredCard name="Category Performance Overview" time="May 06, 2024 09:00 AM" format="PDF" />
                  <DeliveredCard name="Top Performers Report" time="May 06, 2024 10:00 AM" format="Excel" />
                  <DeliveredCard name="User Activity Report" time="May 06, 2024 08:00 AM" format="Excel" />
                  <DeliveredCard name="Performance Summary" time="May 05, 2024 09:00 AM" format="PDF" />
               </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Schedule Overview</h3>
                <div className="space-y-6">
                   <OverviewMetric icon={<CheckCircle2 size={16} />} label="Active Reports" value="19" color="text-green-600" bg="bg-green-50" />
                   <OverviewMetric icon={<Pause size={16} />} label="Paused Reports" value="3" color="text-orange-600" bg="bg-orange-50" />
                   <OverviewMetric icon={<XCircle size={16} />} label="Cancelled Reports" value="2" color="text-rose-600" bg="bg-rose-50" />
                   <OverviewMetric icon={<FileText size={16} />} label="Total Reports" value="24" color="text-blue-600" bg="bg-blue-50" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Quick Actions</h3>
                <div className="space-y-3">
                   <QuickAction icon={<Plus size={14} />} label="Schedule New Report" sub="Create a new scheduled report" />
                   <QuickAction icon={<Users size={14} />} label="Manage Recipients" sub="Add or remove report recipients" />
                   <QuickAction icon={<FileText size={14} />} label="Report Templates" sub="Use pre-built report templates" />
                   <QuickAction icon={<Clock size={14} />} label="Delivery Settings" sub="Configure global delivery settings" />
                </div>
             </div>

             <div className="bg-blue-50/50 p-8 rounded-3xl border border-blue-100 relative overflow-hidden group">
                <div className="relative z-10">
                   <div className="p-3 bg-blue-100 text-blue-600 rounded-xl w-fit mb-4">
                      <Headphones size={20} />
                   </div>
                   <h3 className="text-lg font-black text-blue-900 uppercase tracking-tighter mb-2">Need Help?</h3>
                   <p className="text-[11px] text-blue-700 font-medium leading-relaxed mb-6">Learn how scheduled reports work and get the most out of Ranko.</p>
                   <button className="w-full py-3 bg-white border border-blue-100 rounded-xl text-xs font-black text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                      View Help Center <ArrowRight size={14} />
                   </button>
                </div>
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
    'Active': 'bg-green-50 text-green-600 border-green-100',
    'Paused': 'bg-orange-50 text-orange-600 border-orange-100',
    'Cancelled': 'bg-gray-50 text-gray-400 border-gray-200',
  };
  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${styles[status]}`}>
      {status}
    </span>
  );
}

function DeliveredCard({ name, time, format }: any) {
   return (
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm group hover:shadow-md transition-all">
         <div className="flex justify-between items-center mb-4">
            <div className={`p-2.5 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors`}>
               <FileText size={16} />
            </div>
            <button className="p-1.5 text-gray-300 hover:text-gray-900"><Download size={14} /></button>
         </div>
         <p className="text-[11px] font-black text-gray-900 leading-tight mb-1 truncate">{name}</p>
         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-4">{time} (IST)</p>
         <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${format === 'PDF' ? 'bg-rose-50 text-rose-600' : 'bg-green-50 text-green-600'}`}>{format}</span>
      </div>
   );
}

function OverviewMetric({ icon, label, value, color, bg }: any) {
   return (
      <div className="flex items-center gap-4 group">
         <div className={`p-3 rounded-2xl ${bg} ${color} transition-transform group-hover:scale-110 shadow-sm border border-white`}>
            {icon}
         </div>
         <div className="flex-1">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{label}</p>
            <p className="text-lg font-black text-gray-900 leading-none">{value}</p>
         </div>
      </div>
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
