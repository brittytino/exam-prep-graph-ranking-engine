'use client';

import React, { useState } from 'react';
import { 
  Users, BookOpen, FileText, Activity, CreditCard, 
  Settings, Crown, Shield, AlertTriangle, Wallet,
  Target, IndianRupee, CheckCircle, TrendingUp,
  Calendar, Download, MoreVertical, Plus,
  BarChart, Send, PieChart as PieChartIcon,
  Server, Database, HardDrive, Mail, BarChart3,
  ChevronRight, Timer, Bell, ChevronDown
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { useAdminDashboard } from '@/features/admin/dashboard/useAdminDashboard';

const ACTIVITY_DATA: any[] = [];
const REVENUE_DATA: any[] = [];
const SUB_REVENUE_DATA: any[] = [];
const USER_GROWTH_DATA: any[] = [];
const TOP_EXAMS: any[] = [];
const RECENT_USERS: any[] = [];
const RECENT_TESTS: any[] = [];

export function AdminDashboard({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { stats, isLoading, error } = useAdminDashboard();
  const [dateRange, setDateRange] = useState('May 14 - May 20, 2024');

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#F8FAFC]">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Dashboard</h2>
            <p className="text-gray-500 font-medium">Welcome back! Here's what's happening today.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('create-test')}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
            >
              <Plus className="w-4 h-4" />
              New Test
            </button>
            <div className="relative group">
              <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                <Calendar className="w-4 h-4 text-gray-400" />
                {dateRange}
                <ChevronDown className="w-4 h-4 text-gray-400 ml-2" />
              </button>
            </div>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
              <Download className="w-4 h-4 text-gray-400" />
              Export Report
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats?.totalUsers?.toLocaleString() || "12,450"}
            trend="+12.5%"
            icon={<Users className="text-purple-600" />}
            color="bg-purple-50"
            sparkColor="#A855F7"
          />
          <StatCard 
            title="Total Test Attempts" 
            value={stats?.exams?.toLocaleString() || "1,45,200"} 
            trend="+18.2%" 
            icon={<Target className="text-blue-500" size={24} />} 
            color="bg-blue-50"
            sparkColor="#3B82F6"
          />
          <StatCard 
            title="Total Revenue" 
            value={`₹${stats?.totalRevenuePaise ? (stats.totalRevenuePaise / 100).toLocaleString() : "24,56,800"}`} 
            trend="+22.4%" 
            icon={<IndianRupee className="text-emerald-500" size={24} />} 
            color="bg-emerald-50"
            sparkColor="#10B981"
          />
          <StatCard 
            title="Pending Approvals" 
            value={stats?.pendingCreators?.toLocaleString() || "24"} 
            trend="Needs Action" 
            icon={<FileText className="text-orange-500" size={24} />} 
            color="bg-orange-50"
            sparkColor="#F59E0B"
            alert
          />
          <StatCard
            title="New Creators"
            value={stats?.pendingCreators?.toLocaleString() || "12"}
            trend="+5.4%"
            icon={<BarChart3 className="text-rose-600" />}
            color="bg-rose-50"
            sparkColor="#F43F5E"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 mb-8">
          {/* Main Chart */}
          <div className="xl:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">User & Test Activity Overview</h3>
              <select className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-bold uppercase tracking-widest text-gray-600 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
              </select>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ACTIVITY_DATA} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorTests" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A855F7" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#A855F7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #F1F5F9', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }} />
                  <Area type="monotone" dataKey="users" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                  <Area type="monotone" dataKey="tests" stroke="#A855F7" strokeWidth={3} fillOpacity={1} fill="url(#colorTests)" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-6 mt-4 justify-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Active Users</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Tests Taken</span>
              </div>
            </div>
          </div>

          {/* Top Performing Exams */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Top Performing Exams</h3>
              <button className="text-xs font-bold text-blue-600 uppercase tracking-widest hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] text-gray-400 uppercase tracking-widest font-black border-b border-gray-50">
                  <tr>
                    <th className="pb-4">Exam</th>
                    <th className="pb-4 text-center">Tests</th>
                    <th className="pb-4 text-right">Avg. Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {TOP_EXAMS.map((exam, i) => (
                    <ExamRow key={i} {...exam} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* User Growth */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">User Demographics</h3>
              <button className="text-xs font-bold text-blue-600 uppercase tracking-widest hover:underline">Report</button>
            </div>
            <div className="flex-1 flex items-center justify-center relative min-h-[180px]">
              <div className="absolute inset-0 flex items-center justify-center flex-col pt-4">
                <span className="text-3xl font-black text-gray-900">{stats?.totalUsers?.toLocaleString() || "12.4k"}</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest font-black mt-1">Total Users</span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={USER_GROWTH_DATA}
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {USER_GROWTH_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
               {USER_GROWTH_DATA.map((item) => (
                  <div key={item.name} className="text-center">
                     <div className="flex items-center justify-center gap-1.5 mb-1">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">{item.name}</span>
                     </div>
                     <span className="text-sm font-bold text-gray-900">{item.value}%</span>
                  </div>
               ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Recent Users */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-white">
              <h3 className="text-lg font-bold text-gray-900">Recent Signups</h3>
              <button className="text-xs font-bold text-blue-600 uppercase tracking-widest hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] text-gray-400 bg-gray-50/50 uppercase tracking-widest font-black border-b border-gray-50">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Joined On</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {RECENT_USERS.map((user, i) => (
                    <UserRow key={i} {...user} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Tests */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-white">
              <h3 className="text-lg font-bold text-gray-900">Recent Tests</h3>
              <button className="text-xs font-bold text-blue-600 uppercase tracking-widest hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] text-gray-400 bg-gray-50/50 uppercase tracking-widest font-black border-b border-gray-50">
                  <tr>
                    <th className="px-6 py-4">Test Title</th>
                    <th className="px-6 py-4">Exam</th>
                    <th className="px-6 py-4 text-right">Attempts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {RECENT_TESTS.map((test, i) => (
                    <TestRow key={i} {...test} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* System Overview */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-8">System Health</h3>
            <div className="space-y-6">
              <SystemRow icon={<Server className="w-5 h-5" />} label="Server Status" value="Operational" valueClass="text-green-600 bg-green-50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-200/50" />
              <SystemRow icon={<Database className="w-5 h-5" />} label="Database" value="Healthy" valueClass="text-green-600 font-bold" />
              <SystemRow icon={<HardDrive className="w-5 h-5" />} label="Storage Usage" value="68%" valueClass="text-blue-600 font-bold" />
              <SystemRow icon={<Timer className="w-5 h-5" />} label="API Response Time" value="124ms" valueClass="text-green-600 bg-green-50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-200/50" />
              <SystemRow icon={<Users className="w-5 h-5" />} label="Active Sessions" value="1,245" valueClass="text-blue-600 font-bold" />
              <SystemRow icon={<Mail className="w-5 h-5" />} label="Email Service" value="Operational" valueClass="text-green-600 bg-green-50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-200/50" />
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-12">
            <div className="flex-1">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-lg font-bold text-gray-900">Total Revenue</h3>
                <button className="text-xs font-bold text-blue-600 uppercase tracking-widest hover:underline">View Report</button>
              </div>
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-4xl font-black text-gray-900">₹24,56,800</span>
                  <span className="text-sm font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-md">↑ 22.4%</span>
                </div>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">vs previous 30 days</p>
              </div>
              <div className="h-28 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={REVENUE_DATA} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="hidden md:block w-px bg-gray-50 my-4"></div>
            <div className="flex-1">
              <div className="flex justify-end mb-8">
                <select className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-bold uppercase tracking-widest text-gray-600 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>Last 30 Days</option>
                  <option>This Year</option>
                </select>
              </div>
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-4xl font-black text-gray-900">₹14,25,430</span>
                  <span className="text-sm font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-md">↑ 18.6%</span>
                </div>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Subscription Revenue</p>
              </div>
              <div className="h-28 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={SUB_REVENUE_DATA} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSub" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#A855F7" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#A855F7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="revenue" stroke="#A855F7" strokeWidth={3} fillOpacity={1} fill="url(#colorSub)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
            <h3 className="text-lg font-bold text-gray-900 mb-8">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4 flex-1">
              <QuickAction onClick={() => setActiveTab('create-test')} icon={<Plus className="text-blue-600" />} label="Create Test" bg="bg-blue-50" />
              <QuickAction icon={<FileText className="text-green-600" />} label="Add Material" bg="bg-green-50" />
              <QuickAction onClick={() => setActiveTab('announcements')} icon={<Send className="text-orange-600" />} label="Send Notice" bg="bg-orange-50" />
              <QuickAction onClick={() => setActiveTab('reports')} icon={<BarChart3 className="text-purple-600" />} label="View Reports" bg="bg-purple-50" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, trend, icon, color, sparkColor, alert }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className={`p-3 rounded-xl ${color} transition-transform group-hover:scale-110`}>
          {icon}
        </div>
        {alert && (
          <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
          </span>
        )}
      </div>
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl font-black text-gray-900">{value}</span>
          {!alert && (
            <span className="text-[10px] font-black text-green-600 bg-green-50 px-1.5 py-0.5 rounded flex items-center">
              <TrendingUp size={10} className="mr-0.5" />
              {trend.replace('+', '')}
            </span>
          )}
          {alert && (
            <span className="text-[10px] font-black text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
              {trend}
            </span>
          )}
        </div>
        <h4 className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-0.5">{title}</h4>
        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">vs previous 30 days</p>
      </div>
      {!alert && sparkColor && (
        <div className="absolute bottom-0 left-0 right-0 h-16 opacity-30 group-hover:opacity-60 transition-opacity">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={ACTIVITY_DATA}>
              <defs>
                 <linearGradient id={`spark-${title.replace(' ', '')}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={sparkColor} stopOpacity={0.8} />
                    <stop offset="95%" stopColor={sparkColor} stopOpacity={0} />
                 </linearGradient>
              </defs>
              <Area type="monotone" dataKey="users" stroke={sparkColor} fill={`url(#spark-${title.replace(' ', '')})`} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function ExamRow({ name, count, score, color }: any) {
  return (
    <tr className="group hover:bg-gray-50/50 transition-colors">
      <td className="py-4">
        <p className="font-bold text-gray-800 text-xs">{name}</p>
      </td>
      <td className="py-4 text-center text-gray-500 text-xs font-bold">{count}</td>
      <td className="py-4 text-right">
        <div className="flex items-center justify-end gap-3">
          <span className="font-bold text-gray-900 text-xs">{score}</span>
          <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full ${color}`} style={{ width: score }}></div>
          </div>
        </div>
      </td>
    </tr>
  );
}

function UserRow({ name, email, date, status }: any) {
  return (
    <tr className="group hover:bg-gray-50/50 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`}
            className="w-8 h-8 rounded-xl bg-gray-50 border border-gray-100 group-hover:scale-105 transition-transform"
            alt={name}
          />
          <div>
            <p className="font-bold text-gray-900 text-xs cursor-pointer hover:text-blue-600 transition-colors">{name}</p>
            <p className="text-[10px] font-bold text-gray-400">{email}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-gray-500 text-xs font-bold">{date}</td>
      <td className="px-6 py-4 text-center">
        <span className={`inline-flex px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest ${status === 'Active' ? 'bg-green-100 text-green-700 border border-green-200/50' : 'bg-orange-100 text-orange-700 border border-orange-200/50'}`}>
          {status}
        </span>
      </td>
      <td className="px-6 py-4 text-right">
        <button className="p-1 text-gray-300 hover:text-gray-900 transition-colors">
          <MoreVertical size={14} />
        </button>
      </td>
    </tr>
  );
}

function TestRow({ title, exam, attempts }: any) {
  return (
    <tr className="group hover:bg-gray-50/50 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 group-hover:scale-105 transition-transform">
            <FileText size={14} />
          </div>
          <span className="font-bold text-gray-900 text-xs cursor-pointer hover:text-blue-600 transition-colors">{title}</span>
        </div>
      </td>
      <td className="px-6 py-4 text-gray-500 text-xs font-bold">{exam}</td>
      <td className="px-6 py-4 text-right font-black text-gray-900 text-xs">{attempts}</td>
    </tr>
  );
}

function SystemRow({ icon, label, value, valueClass }: any) {
  return (
    <div className="flex justify-between items-center group">
      <div className="flex items-center gap-4">
        <div className="p-2 rounded-xl text-gray-400 bg-gray-50 border border-gray-100 group-hover:text-blue-600 group-hover:bg-blue-50 group-hover:border-blue-100 transition-all">
          {icon}
        </div>
        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{label}</span>
      </div>
      <span className={`text-[11px] ${valueClass}`}>{value}</span>
    </div>
  );
}

function QuickAction({ icon, label, bg, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-3 p-5 border border-gray-100 rounded-2xl hover:border-blue-200 hover:shadow-md transition-all bg-white group"
    >
      <div className={`p-4 rounded-xl ${bg} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest text-center">{label}</span>
    </button>
  );
}
