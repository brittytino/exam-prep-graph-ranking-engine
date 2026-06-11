"use client";

import React, { useState } from 'react';
import { 
  Search, Filter, ChevronDown, Plus, FileText, 
  BarChart3, Users, Zap, TrendingUp, PieChart as PieChartIcon, 
  Download, Clock, ChevronRight, Calendar, MoreVertical,
  Eye, Copy, Trash2, ArrowUpRight
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { useAdminReports } from '@/features/admin/reports/useAdminReports';

export function AdminReports() {
  const [activeTab, setActiveTab] = useState('All Reports');
  const { data, isLoading } = useAdminReports();

  if (isLoading || !data) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#F8FAFC]">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  const reportsOverviewData = data.reportsOverviewData || [];
  const formatData = data.formatData || [];
  const customReports = data.customReports || [];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Reports</h2>
            <p className="text-gray-500 font-medium">Generate and download detailed reports and insights.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-200">
            <Plus className="w-4 h-4" />
            Create Custom Report
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-8 px-2 overflow-x-auto custom-scrollbar whitespace-nowrap">
          {['All Reports', 'Usage Reports', 'Test Reports', 'User Reports', 'Performance Reports', 'Engagement Reports', 'Custom Reports'].map(tab => (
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

        {/* Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search reports..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            <FilterDropdown label="All Report Types" />
            <FilterDropdown label="All Formats" />
            <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all">
              <Calendar className="w-4 h-4 text-gray-400" />
              May 12 - Jun 11, 2024
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all ml-4">
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
            {/* Popular Reports */}
            <div className="space-y-6">
               <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Popular Reports</h3>
               <div className="flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
                  <PopularCard title="Test Performance Report" sub="Detailed performance analysis of tests and attempts." format="PDF" icon={<FileText className="text-purple-600" />} />
                  <PopularCard title="User Activity Report" sub="User engagement, logins and activity summary." format="Excel" icon={<Users className="text-green-600" />} />
                  <PopularCard title="Overall Analytics Report" sub="Comprehensive overview of key metrics and insights." format="PDF" icon={<TrendingUp className="text-orange-600" />} />
                  <PopularCard title="Performance Summary" sub="Summary of performance across categories and tests." format="Excel" icon={<Zap className="text-blue-600" />} />
                  <PopularCard title="Engagement Report" sub="Insights on user engagement and participation." format="PDF" icon={<TrendingUp className="text-rose-600" />} />
               </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
               {/* Reports Overview */}
               <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-center mb-8">
                     <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Reports Overview</h3>
                     <select className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border-none focus:ring-0">
                        <option>Last 30 Days</option>
                     </select>
                  </div>
                  <div className="grid grid-cols-4 gap-4 mb-8">
                     <ReportMetric label="Reports Generated" value="156" trend="+14.5%" color="green" />
                     <ReportMetric label="Downloads" value="842" trend="+18.7%" color="green" />
                     <ReportMetric label="Unique Users" value="128" trend="+9.3%" color="green" />
                     <ReportMetric label="Scheduled Reports" value="24" trend="+20.0%" color="green" />
                  </div>
                  <div className="h-64 w-full">
                     {reportsOverviewData.length > 0 ? (
                       <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={(data?.reportsOverviewData as any[]) || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                             <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} />
                             <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }}
                             />
                             <Line type="monotone" dataKey="generated" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                             <Line type="monotone" dataKey="downloads" stroke="#10B981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                             <Line type="monotone" dataKey="users" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                          </LineChart>
                       </ResponsiveContainer>
                     ) : (
                       <div className="flex items-center justify-center h-full text-sm font-bold text-gray-400">No data available</div>
                     )}
                  </div>
               </div>

               {/* Reports by Format */}
               <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                  <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Reports by Format</h3>
                  <div className="flex items-center gap-8 mb-8">
                     <div className="h-48 w-48 relative shrink-0">
                        {formatData.length > 0 ? (
                          <>
                             <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                   <Pie
                                      data={(data?.formatData as any[]) || []}
                                      innerRadius={50}
                                      outerRadius={70}
                                      paddingAngle={5}
                                      dataKey="value"
                                      stroke="none"
                                   >
                                      {formatData.map((entry: any, index: number) => (
                                         <Cell key={`cell-${index}`} fill={entry.color} />
                                      ))}
                                   </Pie>
                                </PieChart>
                             </ResponsiveContainer>
                             <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-xl font-black text-gray-900 leading-none">{formatData.reduce((acc: number, item: any) => acc + item.value, 0)}</span>
                                <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Total Reports</span>
                             </div>
                          </>
                        ) : (
                          <div className="flex items-center justify-center h-full text-xs font-bold text-gray-400">No data</div>
                        )}
                     </div>
                     <div className="flex-1 space-y-3">
                        {formatData.map(item => (
                           <div key={item.name} className="flex justify-between items-center group">
                              <div className="flex items-center gap-2">
                                 <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                                 <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.name}</span>
                              </div>
                              <div className="text-right">
                                 <p className="text-[11px] font-black text-gray-900">{item.value.toLocaleString()}</p>
                                 <p className="text-[9px] text-gray-300 font-bold uppercase">({((item.value / 156) * 100).toFixed(1)}%)</p>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
                  <button className="w-full py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all">
                     View Format Details
                  </button>
               </div>
            </div>

            {/* Your Custom Reports */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
               <div className="px-8 py-6 border-b border-gray-50 bg-white">
                  <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Your Custom Reports</h3>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                     <thead className="text-[10px] text-gray-400 uppercase tracking-widest font-black bg-gray-50/30 border-b border-gray-50">
                        <tr>
                           <th className="px-8 py-4">Report Name</th>
                           <th className="px-8 py-4">Type</th>
                           <th className="px-8 py-4">Format</th>
                           <th className="px-8 py-4">Created On</th>
                           <th className="px-8 py-4 text-center">Created By</th>
                           <th className="px-8 py-4 text-right">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                        {customReports.length > 0 ? customReports.map((report: any, i: number) => (
                           <tr key={i} className="hover:bg-gray-50/50 transition-colors group">
                              <td className="px-8 py-5 font-bold text-gray-700">{report.name}</td>
                              <td className="px-8 py-5 font-bold text-gray-500 uppercase tracking-tighter text-[10px]">{report.type}</td>
                              <td className="px-8 py-5">
                                 <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${report.format === 'PDF' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>{report.format}</span>
                              </td>
                              <td className="px-8 py-5 font-bold text-gray-400 text-[11px]">{report.date}</td>
                              <td className="px-8 py-5 text-center">
                                 <div className="flex items-center justify-center gap-2">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${report.user}`} className="w-6 h-6 rounded-full bg-gray-100" alt="" />
                                    <span className="text-[11px] font-black text-gray-900">{report.user}</span>
                                 </div>
                              </td>
                              <td className="px-8 py-5 text-right">
                                 <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Eye size={16} /></button>
                                    <button className="p-2 text-gray-300 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all"><Download size={16} /></button>
                                    <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"><MoreVertical size={16} /></button>
                                 </div>
                              </td>
                           </tr>
                        )) : (
                           <tr>
                              <td colSpan={6} className="px-8 py-12 text-center">
                                 <p className="text-sm font-bold text-gray-400">No custom reports found</p>
                              </td>
                           </tr>
                        )}
                     </tbody>
                  </table>
               </div>
               <div className="p-6 text-center border-t border-gray-50 bg-white">
                  <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All Custom Reports</button>
               </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Recent Reports</h3>
                   <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All</button>
                </div>
                <div className="space-y-5">
                   <RecentReport label="Test Performance Report" time="May 11, 2024 10:30 AM" format="PDF" />
                   <RecentReport label="User Activity Report" time="May 10, 2024 04:15 PM" format="Excel" />
                   <RecentReport label="Overall Analytics Report" time="May 10, 2024 09:45 AM" format="PDF" />
                   <RecentReport label="Performance Summary" time="May 09, 2024 06:20 PM" format="Excel" />
                   <RecentReport label="Engagement Report" time="May 09, 2024 11:10 AM" format="PDF" />
                </div>
             </div>

             <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Scheduled Reports</h3>
                   <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All</button>
                </div>
                <div className="space-y-5">
                   <ScheduledReport label="Weekly Performance Report" time="Every Monday at 09:00 AM" format="PDF" />
                   <ScheduledReport label="Monthly Analytics Report" time="1st of every month at 10:00 AM" format="Excel" />
                   <ScheduledReport label="User Activity Summary" time="Every Friday at 05:00 PM" format="PDF" />
                </div>
                <button className="w-full mt-8 py-3 border border-dashed border-gray-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-400 hover:border-blue-300 hover:text-blue-600 transition-all flex items-center justify-center gap-2">
                   <Plus size={14} /> Schedule New Report
                </button>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group cursor-pointer hover:shadow-lg transition-all">
                <div className="relative z-10">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-4 leading-tight">Need a Custom Report?</h3>
                   <p className="text-[11px] text-gray-400 font-medium leading-relaxed mb-6">Create custom reports tailored to your specific requirements and download in multiple formats.</p>
                   <button className="w-full py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                      Create Custom Report
                   </button>
                </div>
                <div className="absolute -bottom-4 -right-4 w-32 h-32 opacity-10 group-hover:opacity-20 transition-opacity">
                   <img src="https://img.icons8.com/clouds/200/combo-chart.png" alt="" />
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

function PopularCard({ title, sub, format, icon }: any) {
   return (
      <div className="w-72 shrink-0 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
         <div className="flex justify-between items-center mb-6">
            <div className="p-3 bg-gray-50 rounded-2xl group-hover:scale-110 transition-transform">
               {icon}
            </div>
            <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${format === 'PDF' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>{format}</span>
         </div>
         <h4 className="text-sm font-black text-gray-900 uppercase tracking-tighter mb-2 leading-tight">{title}</h4>
         <p className="text-[10px] text-gray-400 font-medium leading-relaxed mb-8">{sub}</p>
         <button className="w-full py-2.5 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
            Generate Report <ChevronDown size={14} className="text-gray-300" />
         </button>
      </div>
   );
}

function ReportMetric({ label, value, trend, color }: any) {
   return (
      <div className="space-y-1">
         <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest truncate">{label}</p>
         <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-black text-gray-900">{value}</span>
            <span className="text-[8px] font-black text-green-600 flex items-center gap-0.5"><ArrowUpRight size={8} /> {trend}</span>
         </div>
      </div>
   );
}

function RecentReport({ label, time, format }: any) {
   return (
      <div className="flex items-center gap-4 group cursor-pointer">
         <div className={`p-2.5 rounded-xl ${format === 'PDF' ? 'bg-rose-50 text-rose-600' : 'bg-green-50 text-green-600'} group-hover:scale-110 transition-transform shadow-sm`}>
            <FileText size={16} />
         </div>
         <div className="flex-1 min-w-0">
            <p className="text-[11px] font-black text-gray-900 truncate leading-none mb-1">{label}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{time}</p>
         </div>
         <div className="flex items-center gap-2">
            <span className={`text-[8px] font-black uppercase tracking-widest opacity-60`}>{format}</span>
            <button className="p-1.5 text-gray-300 hover:text-gray-900 rounded-lg hover:bg-gray-50"><Download size={14} /></button>
         </div>
      </div>
   );
}

function ScheduledReport({ label, time, format }: any) {
   return (
      <div className="flex items-center gap-4 group cursor-pointer">
         <div className={`p-2.5 rounded-xl ${format === 'PDF' ? 'bg-rose-50 text-rose-600' : 'bg-green-50 text-green-600'} group-hover:scale-110 transition-transform shadow-sm`}>
            <Clock size={16} />
         </div>
         <div className="flex-1 min-w-0">
            <p className="text-[11px] font-black text-gray-900 truncate leading-none mb-1">{label}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{time}</p>
         </div>
         <div className="flex items-center gap-2">
            <span className={`text-[8px] font-black uppercase tracking-widest opacity-60`}>{format}</span>
            <button className="p-1.5 text-gray-300 hover:text-gray-900 rounded-lg hover:bg-gray-50"><Calendar size={14} /></button>
         </div>
      </div>
   );
}
