"use client";

import React from 'react';
import {
  Users, CheckCircle, CreditCard, ShieldCheck, TrendingUp,
  Calendar, Download, MoreVertical, Plus, FileText,
  BarChart, Send, PieChart as PieChartIcon,
  Server, Database, HardDrive, Activity, Mail, Wallet, Crown, BarChart3,
  ChevronRight, Timer, Bell
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

const activityData = [
  { name: 'May 12', users: 4000, tests: 2400 },
  { name: 'May 16', users: 3000, tests: 1398 },
  { name: 'May 20', users: 2000, tests: 9800 },
  { name: 'May 24', users: 2780, tests: 3908 },
  { name: 'May 28', users: 1890, tests: 4800 },
  { name: 'Jun 01', users: 2390, tests: 3800 },
  { name: 'Jun 05', users: 3490, tests: 4300 },
  { name: 'Jun 11', users: 3490, tests: 4300 },
];

const userGrowthData = [
  { name: 'New Users', value: 28450, color: '#3B82F6' },
  { name: 'Active Users', value: 15890, color: '#10B981' },
  { name: 'Inactive Users', value: 5896, color: '#F59E0B' },
];

const revenueData = [
  { name: 'W1', revenue: 1000 },
  { name: 'W2', revenue: 1500 },
  { name: 'W3', revenue: 1200 },
  { name: 'W4', revenue: 2000 },
  { name: 'W5', revenue: 1800 },
  { name: 'W6', revenue: 2500 },
  { name: 'W7', revenue: 2300 },
];

const sparklineData = [
  { v: 10 }, { v: 15 }, { v: 8 }, { v: 20 }, { v: 12 }, { v: 25 }, { v: 18 }, { v: 30 }
];

export function AdminDashboard({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  return (
    <div className="flex-1 flex flex-col h-full bg-admin-bg" style={{ zoom: 0.9 }}>
      <AdminHeader title="" />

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
            value="50,236"
            trend="+12.5%"
            icon={<Users className="text-purple-600" />}
            color="bg-purple-50"
            sparkColor="#A855F7"
          />
          <StatCard
            title="Tests Conducted"
            value="12,842"
            trend="+16.8%"
            icon={<FileText className="text-blue-600" />}
            color="bg-blue-50"
            sparkColor="#3B82F6"
          />
          <StatCard
            title="Revenue"
            value="₹18,75,320"
            trend="+22.4%"
            icon={<Wallet className="text-green-600" />}
            color="bg-green-50"
            sparkColor="#10B981"
          />
          <StatCard
            title="Active Subscriptions"
            value="8,923"
            trend="+11.3%"
            icon={<Crown className="text-orange-600" />}
            color="bg-orange-50"
            sparkColor="#F59E0B"
          />
          <StatCard
            title="Avg. Score"
            value="72.4%"
            trend="+5.7%"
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
                <AreaChart data={activityData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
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
                  <ExamRow name="TNPSC Group 4" count="3,245" score="74.2%" color="bg-green-500" />
                  <ExamRow name="TNPSC Group 2/2A" count="2,156" score="71.8%" color="bg-green-500" />
                  <ExamRow name="TNPSC Group 1" count="1,248" score="69.3%" color="bg-green-500" />
                  <ExamRow name="TNPSC VAO" count="1,023" score="68.7%" color="bg-green-500" />
                  <ExamRow name="TNUSRB SI" count="842" score="66.1%" color="bg-green-500" />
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
                <span className="text-2xl font-bold text-gray-900">50,236</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Total Users</span>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={userGrowthData}
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {userGrowthData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 space-y-3">
              {userGrowthData.map((item) => (
                <div key={item.name} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-xs text-gray-500 font-medium">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-900">{item.value.toLocaleString()}</span>
                    <span className="text-[10px] text-gray-400 font-medium">({((item.value / 50236) * 100).toFixed(1)}%)</span>
                  </div>
                </div>
              ))}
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
                  <UserRow name="Karthik R." email="karthik.r@example.com" date="Jun 11, 2024" status="Active" />
                  <UserRow name="Priya S." email="priya.s@example.com" date="Jun 11, 2024" status="Active" />
                  <UserRow name="Vignesh M." email="vignesh.m@example.com" date="Jun 10, 2024" status="Active" />
                  <UserRow name="Arun Kumar" email="arun.k@example.com" date="Jun 10, 2024" status="Inactive" />
                  <UserRow name="Sneha T." email="sneha.t@example.com" date="Jun 09, 2024" status="Active" />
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
                  <TestRow title="Full Test 01" exam="TNPSC Group 4" attempts="1,245" />
                  <TestRow title="Polity - Practice Test" exam="TNPSC Group 2" attempts="987" />
                  <TestRow title="General Studies Mock" exam="TNPSC Group 1" attempts="843" />
                  <TestRow title="Science Quiz" exam="TNPSC Group 4" attempts="642" />
                  <TestRow title="Current Affairs Test" exam="TNPSC VAO" attempts="512" />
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
                  <AreaChart data={revenueData}>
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
                  <AreaChart data={revenueData}>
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
          <AreaChart data={sparklineData}>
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

function UserRow({ name, email, date, status }: any) {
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
}

function TestRow({ title, exam, attempts }: any) {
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
}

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


function AdminHeader({ title }: { title: string }) {
  return (
    <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-50">
      <div className="flex-1 max-w-md">
        <div className="relative group">
          <BarChart className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-500" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-full pl-11 pr-12 py-2.5 bg-gray-50 border border-gray-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-200 transition-all"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <span className="text-[10px] font-bold text-gray-300 border border-gray-200 px-1 rounded-md">⌘ K</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 pr-6 border-r border-gray-100">
          <button className="relative p-2.5 text-gray-400 hover:text-blue-500 bg-gray-50 rounded-full transition-all">
            <Bell size={18} />
            <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-white">8</span>
          </button>
          <button className="relative p-2.5 text-gray-400 hover:text-blue-500 bg-gray-50 rounded-full transition-all">
            <Mail size={18} />
            <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-white">3</span>
          </button>
        </div>

        <button className="flex items-center gap-3 pl-2 group">
          <div className="text-right">
            <p className="text-xs font-black text-gray-900 uppercase tracking-tighter">Admin</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Super Admin</p>
          </div>
          <div className="relative">
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin"
              alt="Profile"
              className="w-10 h-10 rounded-2xl border-2 border-transparent group-hover:border-blue-500 transition-all shadow-sm"
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
          </div>
        </button>
      </div>
    </header>
  );
}
