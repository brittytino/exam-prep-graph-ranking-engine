"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Download, Search, Filter, ChevronDown, 
  MoreVertical, ChevronLeft, ChevronRight,
  Activity, Users, Shield, Database,
  TrendingUp, Lock, MousePointer2, Settings,
  ArrowRight, Info, CheckCircle2, XCircle,
  FileText, Terminal, Globe, Calendar
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';

const logs = [
  { id: 1, date: 'May 20, 2024 10:30 AM', user: 'Priya Patel', role: 'Super Admin', action: 'Created', module: 'Users', desc: 'Created a new user "Rahul Sharma"', ip: '103.21.244.10', status: 'Success' },
  { id: 2, date: 'May 20, 2024 10:15 AM', user: 'Rahul Sharma', role: 'Admin', action: 'Updated', module: 'Courses', desc: 'Updated course "JEE Advanced"', ip: '103.21.244.11', status: 'Success' },
  { id: 3, date: 'May 20, 2024 09:45 AM', user: 'Neha Kapoor', role: 'Admin', action: 'Deleted', module: 'Test', desc: 'Deleted test "Mock Test 05"', ip: '103.21.244.12', status: 'Success' },
  { id: 4, date: 'May 20, 2024 09:30 AM', user: 'System', role: 'System', action: 'Login', module: 'System', desc: 'Admin logged in to the system', ip: '103.21.244.13', status: 'Success' },
  { id: 5, date: 'May 20, 2024 09:10 AM', user: 'Vivek Singh', role: 'Admin', action: 'Created', module: 'Coupons', desc: 'Created coupon "WELCOME20"', ip: '103.21.244.14', status: 'Success' },
  { id: 6, date: 'May 20, 2024 08:55 AM', user: 'Priya Patel', role: 'Super Admin', action: 'Updated', module: 'Settings', desc: 'Updated platform general settings', ip: '103.21.244.15', status: 'Success' },
  { id: 7, date: 'May 20, 2024 08:40 AM', user: 'Arjun Nair', role: 'Admin', action: 'Failed Login', module: 'System', desc: 'Failed login attempt', ip: '103.21.244.16', status: 'Failed' },
  { id: 8, date: 'May 20, 2024 08:20 AM', user: 'Rahul Sharma', role: 'Admin', action: 'Uploaded', module: 'Materials', desc: 'Uploaded material "Physics Notes"', ip: '103.21.244.17', status: 'Success' },
  { id: 9, date: 'May 20, 2024 08:05 AM', user: 'System', role: 'System', action: 'Backup', module: 'System', desc: 'Database backup completed', ip: '103.21.244.18', status: 'Success' },
  { id: 10, date: 'May 20, 2024 07:50 AM', user: 'Neha Kapoor', role: 'Admin', action: 'Updated', module: 'Users', desc: 'Updated user role for "Sahil Verma"', ip: '103.21.244.19', status: 'Success' },
];

const insightData = [
  { name: 'User Management', value: 33, color: '#6366F1' },
  { name: 'Content Management', value: 25, color: '#10B981' },
  { name: 'System Activities', value: 17, color: '#F59E0B' },
  { name: 'Security Activities', value: 10, color: '#EF4444' },
  { name: 'Financial Activities', value: 8, color: '#3B82F6' },
  { name: 'Others', value: 7, color: '#94A3B8' },
];

export function AdminActivityLogs() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Activity Logs" breadcrumbs={['Dashboard', 'Settings', 'Activity Logs']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Activity Logs</h2>
            <p className="text-gray-500 font-medium">Track and monitor all activities performed across the platform.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
             <Download className="w-4 h-4 text-gray-400" />
             Export Logs
          </button>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-5 gap-6 mb-8">
          <StatCard title="Total Activities" value="12,845" sub="+18.6% vs last 30 days" icon={<Activity className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="User Activities" value="8,532" sub="+16.3% vs last 30 days" icon={<Users className="text-green-600" />} color="bg-green-50" />
          <StatCard title="System Activities" value="2,145" sub="+12.8% vs last 30 days" icon={<Settings className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Security Activities" value="1,243" sub="+22.4% vs last 30 days" icon={<Lock className="text-rose-600" />} color="bg-rose-50" />
          <StatCard title="Data Changes" value="925" sub="+14.7% vs last 30 days" icon={<Database className="text-indigo-600" />} color="bg-indigo-50" />
        </div>

        {/* Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search by user, action, module..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            <FilterDropdown label="All Modules" />
            <FilterDropdown label="All Actions" />
            <FilterDropdown label="All Users" />
            <FilterDropdown label="All Roles" />
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer">
               <Calendar size={16} className="text-gray-400" />
               May 01, 2024 - May 20, 2024
               <ChevronDown size={14} className="text-gray-400 ml-2" />
            </div>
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
                           <th className="px-8 py-5 w-10">#</th>
                           <th className="px-4 py-5">Date & Time</th>
                           <th className="px-8 py-5">User</th>
                           <th className="px-8 py-5">Role</th>
                           <th className="px-8 py-5">Action</th>
                           <th className="px-8 py-5">Module</th>
                           <th className="px-8 py-5">Description</th>
                           <th className="px-8 py-5">IP Address</th>
                           <th className="px-8 py-5 text-center">Status</th>
                           <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {logs.map((log) => (
                          <tr key={log.id} className="hover:bg-gray-50/50 transition-colors group">
                             <td className="px-8 py-5 font-black text-gray-400">{log.id}</td>
                             <td className="px-4 py-5">
                                <p className="font-bold text-gray-900 leading-tight whitespace-nowrap">{log.date.split(' ').slice(0,3).join(' ')}</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase">{log.date.split(' ').slice(3).join(' ')}</p>
                             </td>
                             <td className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${log.user}`} className="w-8 h-8 rounded-full bg-gray-100" alt="" />
                                   <span className="font-black text-gray-900 whitespace-nowrap uppercase tracking-tighter">{log.user}</span>
                                </div>
                             </td>
                             <td className="px-8 py-5">
                                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                   log.role === 'Super Admin' ? 'bg-purple-50 text-purple-600' :
                                   log.role === 'Admin' ? 'bg-blue-50 text-blue-600' :
                                   'bg-gray-50 text-gray-600'
                                }`}>{log.role}</span>
                             </td>
                             <td className="px-8 py-5">
                                <span className={`font-black uppercase tracking-widest text-[10px] ${
                                   log.action === 'Deleted' || log.action === 'Failed Login' ? 'text-rose-600' :
                                   log.action === 'Created' ? 'text-green-600' :
                                   log.action === 'Updated' ? 'text-blue-600' :
                                   'text-gray-600'
                                }`}>{log.action}</span>
                             </td>
                             <td className="px-8 py-5 font-black text-gray-900 uppercase tracking-tighter">{log.module}</td>
                             <td className="px-8 py-5">
                                <p className="text-[11px] text-gray-500 font-bold line-clamp-1 min-w-[150px] uppercase tracking-tighter">{log.desc}</p>
                             </td>
                             <td className="px-8 py-5 font-bold text-gray-400 text-xs">{log.ip}</td>
                             <td className="px-8 py-5 text-center">
                                <StatusBadge status={log.status} />
                             </td>
                             <td className="px-8 py-5 text-right">
                                <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all">
                                   <MoreVertical size={16} />
                                </button>
                             </td>
                          </tr>
                        ))}
                      </tbody>
                   </table>
                </div>
                <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 10 of 12,845 activities</p>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                    {[1, 2, 3, 4, 5, '...', 1285].map((p, i) => (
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
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Activity Insights</h3>
                <div className="h-48 w-full relative mb-8">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                         <Pie
                            data={insightData}
                            innerRadius={55}
                            outerRadius={75}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                         >
                            {insightData.map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                         </Pie>
                      </PieChart>
                   </ResponsiveContainer>
                   <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xl font-black text-gray-900 leading-none">12,845</span>
                      <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Total Activities</span>
                   </div>
                </div>
                <div className="space-y-3">
                   {insightData.map(item => (
                      <div key={item.name} className="flex justify-between items-center group">
                         <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest group-hover:text-gray-900 transition-colors">{item.name}</span>
                         </div>
                         <div className="text-right">
                            <p className="text-[10px] font-black text-gray-900">{item.value}%</p>
                         </div>
                      </div>
                   ))}
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Recent Actions</h3>
                <div className="space-y-6">
                   {logs.slice(0, 4).map((log, i) => (
                      <div key={i} className="flex gap-4 group">
                         <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${log.user}`} className="w-8 h-8 rounded-full bg-gray-100 shrink-0 border-2 border-white shadow-sm group-hover:scale-110 transition-transform" alt="" />
                         <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter leading-tight mb-1">{log.user}</p>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest line-clamp-1">{log.desc}</p>
                            <p className="text-[9px] text-blue-600 font-black mt-1 uppercase tracking-widest">{log.date.split(' ').slice(3).join(' ')}</p>
                         </div>
                      </div>
                   ))}
                </div>
                <button className="w-full mt-8 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                   View All Activity <ArrowRight size={14} />
                </button>
             </div>

             <div className="bg-blue-600 p-8 rounded-3xl shadow-xl shadow-blue-100 relative overflow-hidden group">
                <div className="relative z-10">
                   <div className="p-3 bg-white/10 rounded-2xl w-fit mb-6">
                      <Shield className="text-white" size={24} />
                   </div>
                   <h4 className="text-white font-black text-lg uppercase tracking-tighter mb-2">Security Audit</h4>
                   <p className="text-blue-100 text-[11px] font-medium leading-relaxed mb-8 uppercase tracking-widest">Perform a deep audit of all administrative activities.</p>
                   <button className="w-full py-3 bg-white text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                      Start Audit <Terminal size={14} />
                   </button>
                </div>
                <Globe className="absolute -bottom-8 -right-8 w-40 h-40 text-white/5 group-hover:scale-110 transition-transform" />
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

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    'Success': 'bg-green-50 text-green-600 border-green-100',
    'Failed': 'bg-rose-50 text-rose-600 border-rose-100',
  };
  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${styles[status]}`}>
      {status}
    </span>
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
