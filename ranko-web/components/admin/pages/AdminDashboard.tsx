"use client";

import React from 'react';
import { 
  Users, BookOpen, FileText, Activity, CreditCard, 
  Settings, Crown, Shield, AlertTriangle, Wallet,
  Target, IndianRupee, CheckCircle, TrendingUp,
  Calendar, Download, MoreVertical, Plus,
  BarChart, Send, PieChart as PieChartIcon,
  Server, Database, HardDrive, Mail, BarChart3,
  ChevronRight, Timer, Bell
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { useAdminDashboard } from '@/features/admin/dashboard/useAdminDashboard';

export function AdminDashboard({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { stats, isLoading, error } = useAdminDashboard();

  if (isLoading) {
    return <div className="flex-1 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-admin-bg" style={{ zoom: 1 }}>
      <main className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Dashboard</h2>
            <p className="text-gray-500 text-[11px] font-medium uppercase tracking-wider">Welcome back! Here&apos;s what&apos;s happening today.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('create-test')}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
            >
              <Plus className="w-4 h-4" />
              New Test
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
              <Calendar className="w-4 h-4" />
              May 12 - Jun 11, 2024
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>


        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats?.totalUsers?.toLocaleString() || "0"}
            trend="+0%"
            icon={<Users className="text-purple-600" />}
            color="bg-purple-50"
            sparkColor="#A855F7"
          />
          <StatCard 
            title="Total Test Attempts" 
            value={stats?.exams?.toLocaleString() || "0"} 
            trend="+12%" 
            icon={<Target className="text-blue-500" size={24} />} 
          />
          <StatCard 
            title="Total Revenue" 
            value={`₹${stats?.totalRevenuePaise ? (stats.totalRevenuePaise / 100).toLocaleString() : "0"}`} 
            trend="+8%" 
            icon={<IndianRupee className="text-emerald-500" size={24} />} 
          />
          <StatCard 
            title="Pending Approvals" 
            value={stats?.pendingCreators?.toLocaleString() || "0"} 
            trend="Needs Action" 
            icon={<FileText className="text-orange-500" size={24} />} 
            alert
          />
          <StatCard
            title="Pending Creators"
            value={stats?.pendingCreators?.toLocaleString() || "0"}
            trend="+0%"
            icon={<BarChart3 className="text-rose-600" />}
            color="bg-rose-50"
            sparkColor="#F43F5E"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 mb-8">
          {/* Main Chart */}
          <div className="xl:col-span-2 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">User & Test Activity Overview</h3>
              <select className="px-3 py-1.5 border border-gray-200 rounded-md text-sm text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                <option>Last 30 Days</option>
              </select>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[]} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorTests" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A855F7" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#A855F7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="users" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                  <Area type="monotone" dataKey="tests" stroke="#A855F7" strokeWidth={3} fillOpacity={1} fill="url(#colorTests)" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-xs text-gray-500 font-medium">Users</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className="text-xs text-gray-500 font-medium">Tests</span>
              </div>
            </div>
          </div>

          {/* Top Performing Exams */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Top Performing Exams</h3>
              <button className="text-sm text-blue-600 font-bold hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                  <tr>
                    <th className="pb-4">Exam</th>
                    <th className="pb-4 text-center">Tests</th>
                    <th className="pb-4 text-right">Avg. Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-gray-500 italic text-xs">No exams data available.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* User Growth */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">User Growth</h3>
              <button className="text-sm text-blue-600 font-bold hover:underline">View All</button>
            </div>
            <div className="flex-1 flex items-center justify-center relative min-h-[180px]">
              <div className="absolute inset-0 flex items-center justify-center flex-col pt-4">
                <span className="text-2xl font-bold text-gray-900">{stats?.totalUsers?.toLocaleString() || "0"}</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Total Users</span>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={[]}
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {/* Cells removed due to empty data */}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 space-y-3">
              <p className="text-gray-500 text-xs text-center italic">No growth data available.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Recent Users */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Recent Users</h3>
              <button className="text-sm text-blue-600 font-bold hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] text-gray-400 bg-gray-50/50 uppercase tracking-widest font-bold border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Joined On</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500 italic text-xs">No recent users.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Tests */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Recent Tests</h3>
              <button className="text-sm text-blue-600 font-bold hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] text-gray-400 bg-gray-50/50 uppercase tracking-widest font-bold border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4">Test Title</th>
                    <th className="px-6 py-4">Exam</th>
                    <th className="px-6 py-4 text-right">Attempts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500 italic text-xs">No recent tests.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* System Overview */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-8">System Overview</h3>
            <div className="space-y-7">
              <SystemRow icon={<Server className="w-5 h-5" />} label="Server Status" value="Operational" valueClass="text-green-600 bg-green-50 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" />
              <SystemRow icon={<Database className="w-5 h-5" />} label="Database" value="Healthy" valueClass="text-green-600 font-bold" />
              <SystemRow icon={<HardDrive className="w-5 h-5" />} label="Storage Usage" value="68%" valueClass="text-blue-600 font-bold" />
              <SystemRow icon={<Timer className="w-5 h-5" />} label="API Response Time" value="124ms" valueClass="text-green-600 bg-green-50 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" />
              <SystemRow icon={<Users className="w-5 h-5" />} label="Active Sessions" value="1,245" valueClass="text-blue-600 font-bold" />
              <SystemRow icon={<Mail className="w-5 h-5" />} label="Email Service" value="Operational" valueClass="text-green-600 bg-green-50 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" />
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white p-8 rounded-xl border border-gray-100 shadow-sm flex gap-12">
            <div className="flex-1">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-lg font-bold text-gray-900">Revenue Overview</h3>
                <button className="text-sm text-blue-600 font-bold hover:underline">View Report</button>
              </div>
              <div className="mb-6">
                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">Total Revenue</p>
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-bold text-gray-900">₹18,75,320</span>
                  <span className="text-sm font-bold text-green-600">↑ 22.4%</span>
                </div>
              </div>
              <div className="h-24 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={[]}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="w-px bg-gray-100 my-4"></div>
            <div className="flex-1">
              <div className="flex justify-end mb-8">
                <select className="px-3 py-1.5 border border-gray-200 rounded-md text-sm text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>Last 30 Days</option>
                </select>
              </div>
              <div className="mb-6">
                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">Subscription Revenue</p>
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-bold text-gray-900">₹14,25,430</span>
                  <span className="text-sm font-bold text-green-600">↑ 18.6%</span>
                </div>
              </div>
              <div className="h-24 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={[]}>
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

          <div className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm flex flex-col">
            <h3 className="text-lg font-bold text-gray-900 mb-8">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4 flex-1">
              <QuickAction onClick={() => setActiveTab('create-test')} icon={<Plus className="text-blue-600" />} label="Create Test" bg="bg-blue-50" />
              <QuickAction icon={<FileText className="text-green-600" />} label="Add Material" bg="bg-green-50" />
              <QuickAction onClick={() => setActiveTab('announcements')} icon={<Send className="text-orange-600" />} label="Send Announcement" bg="bg-orange-50" />
              <QuickAction onClick={() => setActiveTab('reports')} icon={<BarChart3 className="text-purple-600" />} label="View Reports" bg="bg-purple-50" />
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}

function StatCard({ title, value, trend, icon, color, sparkColor }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className={`p-3 rounded-xl ${color} transition-transform group-hover:scale-110`}>
          {icon}
        </div>
      </div>
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl font-bold text-gray-900">{value}</span>
          <span className="text-xs font-bold text-green-600 flex items-center">
            <TrendingUp size={12} className="mr-0.5" />
            {trend.replace('+', '')}
          </span>
        </div>
        <h4 className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-0.5">{title}</h4>
        <p className="text-[10px] text-gray-300 font-medium">vs last 30 days</p>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-12 opacity-40 group-hover:opacity-100 transition-opacity">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={[]}>
            <Area type="monotone" dataKey="v" stroke={sparkColor} fill={sparkColor} fillOpacity={0.1} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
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

const UserRow = React.memo(function UserRow({ name, email, date, status }: any) {
  return (
    <tr className="group hover:bg-gray-50/50 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`}
            className="w-8 h-8 rounded-full bg-gray-50 border border-gray-100"
            alt={name}
          />
          <div>
            <p className="font-bold text-gray-900 text-xs">{name}</p>
            <p className="text-[10px] text-gray-400">{email}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-gray-500 text-xs font-bold">{date}</td>
      <td className="px-6 py-4 text-center">
        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${status === 'Active' ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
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
});

const TestRow = React.memo(function TestRow({ title, exam, attempts }: any) {
  return (
    <tr className="group hover:bg-gray-50/50 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100">
            <FileText size={14} />
          </div>
          <span className="font-bold text-gray-900 text-xs">{title}</span>
        </div>
      </td>
      <td className="px-6 py-4 text-gray-500 text-xs font-bold">{exam}</td>
      <td className="px-6 py-4 text-right font-bold text-gray-900 text-xs">{attempts}</td>
    </tr>
  );
});

function SystemRow({ icon, label, value, valueClass }: any) {
  return (
    <div className="flex justify-between items-center group">
      <div className="flex items-center gap-4">
        <div className="p-1.5 rounded-lg text-gray-400 group-hover:text-blue-500 group-hover:bg-blue-50 transition-all">
          {icon}
        </div>
        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label}</span>
      </div>
      <span className={`text-[11px] ${valueClass}`}>{value}</span>
    </div>
  );
}

function QuickAction({ icon, label, bg, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-3 p-4 border border-gray-50 rounded-2xl hover:border-blue-200 hover:shadow-md transition-all bg-white group"
    >
      <div className={`p-4 rounded-full ${bg} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-center">{label}</span>
    </button>
  );
}


