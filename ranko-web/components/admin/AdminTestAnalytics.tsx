"use client";

import React, { useState } from 'react';
import { AdminHeader } from './AdminHeader';
import { 
  Users, CheckCircle2, Clock, FileText, Trophy, Eye, Edit3, MoreVertical,
  Edit, PlusCircle, Copy, BarChart2, Download, Trash2, ArrowRight
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const performanceData = [
  { name: 'May 12', avg: 45, top: 68, attempts: 20 },
  { name: 'May 16', avg: 60, top: 72, attempts: 30 },
  { name: 'May 20', avg: 50, top: 78, attempts: 35 },
  { name: 'May 24', avg: 65, top: 80, attempts: 40 },
  { name: 'May 28', avg: 58, top: 75, attempts: 45 },
  { name: 'Jun 01', avg: 72, top: 85, attempts: 55 },
  { name: 'Jun 05', avg: 68, top: 90, attempts: 50 },
  { name: 'Jun 11', avg: 75, top: 96, attempts: 60 },
];

const scoreDistribution = [
  { name: '90% and above', value: 2345, color: '#10B981' },
  { name: '75% - 89%', value: 6543, color: '#3B82F6' },
  { name: '50% - 74%', value: 11234, color: '#F59E0B' },
  { name: 'Below 50%', value: 5220, color: '#EF4444' },
];

export function AdminTestAnalytics() {
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]">
      <AdminHeader title="TNPSC Group 4 Full Test 01" breadcrumbs={['Dashboard', 'Tests', 'TNPSC Group 4 Full Test 01']} />
      
      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-3xl font-bold text-gray-900">TNPSC Group 4 Full Test 01</h2>
              <span className="inline-flex px-2.5 py-1 rounded text-xs font-medium bg-green-50 text-green-600 border border-green-200">Published</span>
            </div>
            <p className="text-gray-500">Full length test covering all sections as per the latest pattern.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <Eye className="w-4 h-4" />
              Preview Test
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <Edit3 className="w-4 h-4" />
              Edit Test
            </button>
            <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <MoreVertical className="w-4 h-4" />
              More
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-8 border-b border-gray-200 mb-8">
          {['Overview', 'Questions', 'Attempts', 'Analytics', 'Settings'].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab} {tab === 'Questions' && <span className="ml-1 text-xs px-1.5 bg-gray-100 text-gray-600 rounded">200</span>}
              {tab === 'Attempts' && <span className="ml-1 text-xs px-1.5 bg-gray-100 text-gray-600 rounded">25,342</span>}
            </button>
          ))}
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <StatCard title="Total Attempts" value="25,342" trend="+18.7%" trendUp={true} icon={<Users className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Average Score" value="72.4%" trend="+6.3%" trendUp={true} icon={<CheckCircle2 className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Average Time" value="1h 18m 45s" trend="↓ 4.6%" trendUp={false} icon={<Clock className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Completion Rate" value="68.9%" trend="+7.8%" trendUp={true} icon={<FileText className="text-purple-600" />} color="bg-purple-50" />
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`p-4 rounded-xl bg-amber-50`}>
              <Trophy className="text-amber-500" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-1">Top Score</h4>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-gray-900">96.5%</span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">by Karthik R.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Performance Overview Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900">Performance Overview</h3>
                <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center text-[10px] text-gray-500 cursor-help">i</div>
              </div>
              <select className="px-3 py-1.5 border border-gray-200 rounded-md text-sm text-gray-600 bg-white">
                <option>Last 30 Days</option>
              </select>
            </div>
            
            <div className="flex gap-6 mb-4">
              <div className="flex items-center gap-2"><div className="w-3 h-1 bg-blue-500 rounded"></div><span className="text-xs font-medium text-gray-600">Average Score (%)</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-1 bg-green-500 rounded"></div><span className="text-xs font-medium text-gray-600">Top Score (%)</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-1 bg-purple-500 rounded"></div><span className="text-xs font-medium text-gray-600">Attempts</span></div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} tickFormatter={(value) => `${value}%`} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Line type="monotone" dataKey="avg" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="top" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="attempts" stroke="#A855F7" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            {/* Section-wise Average Score */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Section-wise Average Score</h3>
              <div className="grid grid-cols-3 gap-4 text-xs font-medium text-gray-500 mb-2 uppercase">
                <div className="col-span-2">Section</div>
                <div className="text-right">Average Score</div>
                {/* <div className="text-right">Attempts</div> */}
              </div>
              <div className="space-y-5">
                <SectionScore section="General Studies" score="76.8%" attempts="25,342" />
                <SectionScore section="Aptitude & Mental Ability" score="71.2%" attempts="25,342" />
                <SectionScore section="General Tamil" score="69.4%" attempts="25,342" />
                <SectionScore section="Current Affairs" score="74.1%" attempts="25,342" />
              </div>
              <button className="mt-6 text-sm text-blue-600 font-medium hover:underline flex items-center gap-1">
                View Section Analysis <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Test Information */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Test Information</h3>
              <div className="space-y-4">
                <InfoRow label="Test Type" value="Full Test" />
                <InfoRow label="Category" value="TNPSC Group 4" />
                <InfoRow label="Total Questions" value="200" />
                <InfoRow label="Total Marks" value="300" />
                <InfoRow label="Duration" value="3h 00m" />
                <InfoRow label="Negative Marking" value="0.25" />
                <InfoRow label="Language" value="English, Tamil" />
                <InfoRow label="Published On" value="Jun 10, 2024 at 10:30 AM" />
                <div className="flex justify-between items-center pt-2">
                  <span className="text-sm text-gray-500">Created By</span>
                  <div className="flex items-center gap-2">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" className="w-6 h-6 rounded-full bg-gray-200" alt="Admin" />
                    <span className="text-sm font-medium text-gray-900">Admin</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Recent Attempts */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
              <h3 className="text-lg font-bold text-gray-900">Recent Attempts</h3>
              <button className="text-sm text-blue-600 font-medium hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase border-b border-gray-100 bg-gray-50/50">
                  <tr>
                    <th className="px-6 py-3 font-medium">User</th>
                    <th className="px-6 py-3 font-medium">Score</th>
                    <th className="px-6 py-3 font-medium">Time Taken</th>
                    <th className="px-6 py-3 font-medium">Attempted On</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <AttemptRow name="Karthik R." score="96.5%" scoreRaw="(289/300)" time="2h 28m" date="Jun 11, 2024, 09:15 AM" color="text-green-600" />
                  <AttemptRow name="Priya S." score="88.0%" scoreRaw="(264/300)" time="2h 35m" date="Jun 11, 2024, 08:42 AM" color="text-green-600" />
                  <AttemptRow name="Vignesh M." score="82.3%" scoreRaw="(247/300)" time="2h 41m" date="Jun 11, 2024, 07:30 AM" color="text-green-600" />
                  <AttemptRow name="Arun Kumar" score="78.0%" scoreRaw="(234/300)" time="2h 50m" date="Jun 11, 2024, 07:15 AM" color="text-green-600" />
                  <AttemptRow name="Sneha T." score="75.6%" scoreRaw="(227/300)" time="2h 55m" date="Jun 11, 2024, 06:58 AM" color="text-green-600" />
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-gray-100 bg-white">
              <button className="text-sm text-blue-600 font-medium hover:underline flex items-center gap-1">
                View All Attempts <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Score Distribution */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Score Distribution</h3>
            <div className="flex-1 flex items-center justify-between">
              <div className="w-1/2 h-48 relative">
                <div className="absolute inset-0 flex items-center justify-center flex-col z-10">
                  <span className="text-2xl font-bold text-gray-900">25,342</span>
                  <span className="text-xs text-gray-500">Attempts</span>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={scoreDistribution}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {scoreDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-4 pl-4">
                {scoreDistribution.map(item => (
                  <div key={item.name} className="flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-sm font-medium text-gray-900">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2 pl-5">
                      <span className="text-sm text-gray-900 font-bold">{item.value.toLocaleString()}</span>
                      <span className="text-xs text-gray-500">({((item.value/25342)*100).toFixed(1)}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button className="mt-4 text-sm text-blue-600 font-medium hover:underline flex items-center gap-1">
              View Detailed Analytics <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Quick Actions</h3>
            <div className="grid grid-cols-3 gap-4">
              <QuickAction icon={<Edit className="text-blue-600" />} label="Edit Test" bg="bg-blue-50" />
              <QuickAction icon={<PlusCircle className="text-green-600" />} label="Add Questions" bg="bg-green-50" />
              <QuickAction icon={<Copy className="text-purple-600" />} label="Duplicate Test" bg="bg-purple-50" />
              <QuickAction icon={<BarChart2 className="text-blue-600" />} label="View Analytics" bg="bg-blue-50" />
              <QuickAction icon={<Download className="text-gray-600" />} label="Download Report" bg="bg-gray-50" />
              <QuickAction icon={<Trash2 className="text-red-600" />} label="Unpublish Test" bg="bg-red-50" text="text-red-600" hover="hover:border-red-200" />
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}

function StatCard({ title, value, trend, trendUp, icon, color }: any) {
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
      <div className={`p-4 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-medium text-gray-500 mb-1">{title}</h4>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-gray-900">{value}</span>
          <span className={`text-xs font-medium mb-1 ${trendUp ? 'text-green-600' : 'text-red-600'}`}>{trend}</span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">vs last 30 days</p>
      </div>
    </div>
  );
}

function SectionScore({ section, score, attempts }: any) {
  const scoreNum = parseFloat(score);
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-900">{section}</span>
        <span className="text-sm font-bold text-gray-900">{score}</span>
      </div>
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-green-500 rounded-full" style={{ width: score }}></div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string, value: string | number }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0 last:pb-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  );
}

function AttemptRow({ name, score, scoreRaw, time, date, color }: any) {
  return (
    <tr className="hover:bg-gray-50/50">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`} className="w-8 h-8 rounded-full bg-gray-100" alt={name} />
          <span className="font-medium text-gray-900">{name}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`font-bold ${color}`}>{score}</span>
        <span className="text-xs text-gray-500 ml-1">{scoreRaw}</span>
      </td>
      <td className="px-6 py-4 text-gray-600">{time}</td>
      <td className="px-6 py-4 text-gray-600">{date}</td>
      <td className="px-6 py-4 text-right">
        <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"><Eye className="w-4 h-4" /></button>
      </td>
    </tr>
  );
}

function QuickAction({ icon, label, bg, text = "text-gray-700", hover = "hover:border-gray-300" }: any) {
  return (
    <button className={`flex flex-col items-center justify-center gap-3 p-4 border border-gray-100 rounded-xl ${hover} hover:shadow-sm transition-all bg-white group`}>
      <div className={`p-3 rounded-xl ${bg} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <span className={`text-xs font-medium text-center ${text}`}>{label}</span>
    </button>
  );
}
