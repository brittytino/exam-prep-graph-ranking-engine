import React from 'react';
import { Wallet, IndianRupee, FileText, Download, TrendingUp, Users } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useCreatorAnalytics } from '@/features/creator/useCreatorAnalytics';

export function CreatorDashboard() {
  const { data, isLoading } = useCreatorAnalytics();

  const totalEarnings = data?.totalEarningsPaise ? data.totalEarningsPaise / 100 : 0;
  const pendingBalance = data?.pendingBalancePaise ? data.pendingBalancePaise / 100 : 0;
  const recentSales = data?.recentSales || [];

  const chartData = [
    { name: 'Mon', earnings: 1200 },
    { name: 'Tue', earnings: 1800 },
    { name: 'Wed', earnings: 1500 },
    { name: 'Thu', earnings: 2200 },
    { name: 'Fri', earnings: 2800 },
    { name: 'Sat', earnings: 3500 },
    { name: 'Sun', earnings: 4200 },
  ]; // This could be populated by actual analytics later

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Welcome & Highlights */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white flex justify-between items-center shadow-lg shadow-blue-500/20">
        <div>
          <h2 className="text-3xl font-black mb-2">Creator Dashboard</h2>
          <p className="text-blue-100 font-medium">Track your content performance, earnings, and manage your materials.</p>
        </div>
        <div className="hidden md:flex gap-4">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center min-w-[120px]">
            <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest mb-1">Total Earned</p>
            <h3 className="text-2xl font-black">₹{totalEarnings.toFixed(2)}</h3>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center min-w-[120px]">
            <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest mb-1">Pending</p>
            <h3 className="text-2xl font-black text-amber-300">₹{pendingBalance.toFixed(2)}</h3>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Earnings', value: `₹${totalEarnings.toFixed(2)}`, trend: '+15%', icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Pending Balance', value: `₹${pendingBalance.toFixed(2)}`, trend: '-', icon: Wallet, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Active Materials', value: '12', trend: '+2', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Total Downloads', value: '1,248', trend: '+12%', icon: Download, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} shrink-0`}>
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-1">{stat.label}</p>
              <h4 className="text-xl font-black text-gray-900 mb-1">{isLoading ? '-' : stat.value}</h4>
              <span className={`text-[10px] font-black ${stat.trend.startsWith('+') ? 'text-emerald-500' : 'text-gray-400'}`}>{stat.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Chart & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Revenue Overview</h3>
            <select className="bg-gray-50 border-none text-xs font-bold text-gray-500 rounded-lg px-3 py-1.5 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} tickFormatter={(val) => `₹${val}`} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="earnings" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Recent Sales</h3>
            <button className="text-blue-600 text-[10px] font-bold uppercase tracking-widest hover:underline">View All</button>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {isLoading ? (
              <p className="text-gray-500 text-sm">Loading sales...</p>
            ) : recentSales.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3">
                  <TrendingUp size={20} />
                </div>
                <p className="text-gray-500 text-sm font-medium">No sales yet. Keep creating!</p>
              </div>
            ) : (
              recentSales.map((sale: any, i: number) => (
                <div key={i} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <IndianRupee size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 truncate max-w-[120px]">{sale.materialTitle}</h4>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{new Date(sale.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-emerald-600">+₹{(sale.amountPaise / 100).toFixed(2)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
