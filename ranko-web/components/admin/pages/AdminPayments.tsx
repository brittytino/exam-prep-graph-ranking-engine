"use client";

import React from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Plus, Download, Search, Filter, ChevronDown, 
  MoreVertical, ChevronLeft, ChevronRight,
  TrendingUp, TrendingDown, DollarSign, CheckCircle2,
  Clock, RotateCcw, CreditCard, Wallet, Landmark,
  ArrowRight, FileText, Settings
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const transactions = [
  { id: 'TXN10024', user: 'Rahul Sharma', email: 'rahul.sharma@example.com', desc: 'Course Purchase', sub: 'Full Stack Development', amount: '₹4,999', method: 'Visa **** 4242', status: 'Completed', date: 'May 20, 2024 10:30 AM', type: 'Visa' },
  { id: 'TXN10023', user: 'Priya Patel', email: 'priya.patel@example.com', desc: 'Subscription', sub: 'Ranko Pro - Monthly', amount: '₹1,499', method: 'UPI', status: 'Completed', date: 'May 20, 2024 09:15 AM', type: 'UPI' },
  { id: 'TXN10022', user: 'Amit Kumar', email: 'amit.kumar@example.com', desc: 'Test Series Purchase', sub: 'GATE 2024 Test Series', amount: '₹2,499', method: 'Mastercard **** 5555', status: 'Completed', date: 'May 19, 2024 07:45 PM', type: 'Mastercard' },
  { id: 'TXN10021', user: 'Sneha Reddy', email: 'sneha.reddy@example.com', desc: 'Course Purchase', sub: 'Data Science Mastery', amount: '₹3,999', method: 'Razorpay Wallet', status: 'Pending', date: 'May 19, 2024 04:20 PM', type: 'Wallet' },
  { id: 'TXN10020', user: 'Vikram Singh', email: 'vikram.singh@example.com', desc: 'Subscription', sub: 'Ranko Pro - Annual', amount: '₹14,999', method: 'Net Banking', status: 'Completed', date: 'May 18, 2024 11:10 AM', type: 'Landmark' },
  { id: 'TXN10019', user: 'Neha Gupta', email: 'neha.gupta@example.com', desc: 'Course Purchase', sub: 'UI/UX Design Fundamentals', amount: '₹2,999', method: 'Visa **** 1111', status: 'Failed', date: 'May 18, 2024 10:05 AM', type: 'Visa' },
  { id: 'TXN10018', user: 'Arjun Mehta', email: 'arjun.mehta@example.com', desc: 'Test Series Purchase', sub: 'JEE Advanced 2024', amount: '₹1,999', method: 'UPI', status: 'Completed', date: 'May 17, 2024 08:30 PM', type: 'UPI' },
  { id: 'TXN10017', user: 'Kavya Nair', email: 'kavya.nair@example.com', desc: 'Course Purchase', sub: 'Python for Beginners', amount: '₹999', method: 'Razorpay Wallet', status: 'Refunded', date: 'May 17, 2024 06:15 PM', type: 'Wallet' },
];

const revenueData = [
  { name: 'May 14', value: 12000 },
  { name: 'May 15', value: 18000 },
  { name: 'May 16', value: 25000 },
  { name: 'May 17', value: 35000 },
  { name: 'May 18', value: 50000 },
  { name: 'May 19', value: 58000 },
  { name: 'May 20', value: 52000 },
];

const methodData = [
  { name: 'UPI', value: 45.2, color: '#6366F1' },
  { name: 'Cards', value: 32.8, color: '#10B981' },
  { name: 'Net Banking', value: 15.6, color: '#3B82F6' },
  { name: 'Wallets', value: 6.4, color: '#F59E0B' },
];

export function AdminPayments() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Payments" breadcrumbs={['Dashboard', 'Finance', 'Payments']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Payments</h2>
            <p className="text-gray-500 font-medium">Track and manage all payment transactions and history.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Download className="w-4 h-4 text-gray-400" />
                Download Statement
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Plus className="w-4 h-4" />
                Make Payment
             </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Revenue" value="₹2,45,680" trend="+14.6%" icon={<DollarSign className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Successful Payments" value="156" trend="+12.3%" icon={<CheckCircle2 className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Pending Payments" value="8" trend="-11.1%" trendDown icon={<Clock className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Refunds Issued" value="₹12,450" trend="+5.2%" icon={<RotateCcw className="text-rose-600" />} color="bg-rose-50" />
        </div>

        {/* Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search transactions..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            <FilterDropdown label="All Status" />
            <FilterDropdown label="All Payment Methods" />
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer">
               <Clock size={16} className="text-gray-400" />
               May 14 - May 20, 2024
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
                      <th className="px-8 py-5">Transaction ID</th>
                      <th className="px-8 py-5">User</th>
                      <th className="px-8 py-5">Description</th>
                      <th className="px-8 py-5">Amount</th>
                      <th className="px-8 py-5">Payment Method</th>
                      <th className="px-8 py-5 text-center">Status</th>
                      <th className="px-8 py-5">Date</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {transactions.map((txn, i) => (
                      <tr key={txn.id} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="px-8 py-5 font-black text-blue-600 cursor-pointer hover:underline">{txn.id}</td>
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${txn.user}`} className="w-8 h-8 rounded-full bg-gray-100" alt="" />
                             <div>
                                <p className="font-bold text-gray-900">{txn.user}</p>
                                <p className="text-[10px] text-gray-400 font-bold">{txn.email}</p>
                             </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <p className="font-black text-gray-900">{txn.desc}</p>
                          <p className="text-[10px] text-gray-400 font-bold">{txn.sub}</p>
                        </td>
                        <td className="px-8 py-5 font-black text-gray-900">{txn.amount}</td>
                        <td className="px-8 py-5">
                           <div className="flex items-center gap-2">
                              {txn.type === 'Visa' || txn.type === 'Mastercard' ? <CreditCard size={14} className="text-blue-500" /> : 
                               txn.type === 'UPI' ? <CheckCircle2 size={14} className="text-green-500" /> :
                               txn.type === 'Wallet' ? <Wallet size={14} className="text-orange-500" /> :
                               <Landmark size={14} className="text-indigo-500" />}
                              <span className="font-bold text-gray-600">{txn.method}</span>
                           </div>
                        </td>
                        <td className="px-8 py-5 text-center">
                          <StatusBadge status={txn.status} />
                        </td>
                        <td className="px-8 py-5">
                          <p className="font-black text-gray-900">{txn.date.split(' ').slice(0,3).join(' ')}</p>
                          <p className="text-[10px] text-gray-400 font-bold">{txn.date.split(' ').slice(3).join(' ')}</p>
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
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 10 of 156 transactions</p>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                  {[1, 2, 3, 4, 5, '...', 16].map((p, i) => (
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
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Payment Summary</h3>
                   <select className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border-none">
                      <option>This Month</option>
                   </select>
                </div>
                <div className="space-y-4">
                   <SummaryRow label="Total Revenue" value="₹2,45,680.00" />
                   <SummaryRow label="Tax Collected" value="₹24,568.00" />
                   <SummaryRow label="Net Revenue" value="₹2,21,112.00" color="text-green-600" />
                   <SummaryRow label="Average Order Value" value="₹1,573.59" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Revenue Overview</h3>
                   <select className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border-none">
                      <option>This Month</option>
                   </select>
                </div>
                <div className="h-48 w-full mb-4">
                   <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={revenueData}>
                         <Line type="monotone" dataKey="value" stroke="#6366F1" strokeWidth={3} dot={false} />
                         <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }} />
                      </LineChart>
                   </ResponsiveContainer>
                </div>
                <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-gray-400">
                   <span>May 14</span>
                   <span>May 20</span>
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Payment Methods</h3>
                <div className="flex items-center gap-6">
                   <div className="h-32 w-32 relative shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                            <Pie
                               data={methodData}
                               innerRadius={35}
                               outerRadius={50}
                               paddingAngle={5}
                               dataKey="value"
                               stroke="none"
                            >
                               {methodData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                               ))}
                            </Pie>
                         </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Total</span>
                         <span className="text-xs font-black text-gray-900 leading-none">₹2.4L</span>
                      </div>
                   </div>
                   <div className="flex-1 space-y-3">
                      {methodData.map(item => (
                         <div key={item.name} className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                               <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{item.name}</span>
                            </div>
                            <span className="text-[10px] font-black text-gray-900">{item.value}%</span>
                         </div>
                      ))}
                   </div>
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Quick Actions</h3>
                <div className="space-y-3">
                   <QuickAction icon={<FileText size={14} />} label="View All Transactions" />
                   <QuickAction icon={<RotateCcw size={14} />} label="Manage Refunds" />
                   <QuickAction icon={<Settings size={14} />} label="Payment Settings" />
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, trend, icon, color, trendDown }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-all">
      <div className={`p-4 rounded-xl ${color} transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</h4>
        <div className="flex items-end gap-1.5">
          <span className="text-xl font-black text-gray-900 leading-none">{value}</span>
          <span className={`text-[9px] font-black ${trendDown ? 'text-rose-500' : 'text-green-600'}`}>{trend}</span>
        </div>
        <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mt-1 leading-none">vs last month</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    'Completed': 'bg-green-50 text-green-600 border-green-100',
    'Pending': 'bg-orange-50 text-orange-600 border-orange-100',
    'Failed': 'bg-rose-50 text-rose-600 border-rose-100',
    'Refunded': 'bg-gray-50 text-gray-400 border-gray-200',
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

function SummaryRow({ label, value, color = 'text-gray-900' }: any) {
   return (
      <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
         <span className={`text-[11px] font-black uppercase tracking-tighter ${color}`}>{value}</span>
      </div>
   );
}

function QuickAction({ icon, label }: any) {
   return (
     <button className="w-full flex items-center justify-between p-3.5 bg-white border border-gray-50 rounded-2xl hover:border-blue-100 hover:shadow-sm transition-all group text-left">
        <div className="flex items-center gap-3">
           <div className="p-2 bg-gray-50 rounded-lg group-hover:scale-110 transition-transform">
              {icon}
           </div>
           <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none">{label}</p>
        </div>
        <ArrowRight size={14} className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
     </button>
   );
 }
