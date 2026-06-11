'use client';

import React, { useState, useMemo } from 'react';
import { 
  Plus, Download, Search, Filter, ChevronDown, 
  MoreVertical, ChevronLeft, ChevronRight,
  TrendingUp, TrendingDown, DollarSign, CheckCircle2,
  Clock, RotateCcw, CreditCard, Wallet, Landmark,
  ArrowRight, FileText, Settings, X, FileBox
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const INITIAL_TRANSACTIONS: any[] = [];
const revenueData: any[] = [];
const methodData: any[] = [];

import { useAdminTransactions } from '@/features/admin/transactions/useAdminTransactions';

export function AdminPayments() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [methodFilter, setMethodFilter] = useState('All Methods');

  const { data: transactions, isLoading, error } = useAdminTransactions();

  const filteredTransactions = useMemo(() => {
    return (transactions || []).filter((txn: any) => {
      const matchesSearch = txn.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (txn.user?.fullName || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      const mappedStatus = txn.status.charAt(0).toUpperCase() + txn.status.slice(1);
      const matchesStatus = statusFilter === 'All Status' || mappedStatus === statusFilter;
      
      // Map API provider to method filter
      let matchesMethod = true;
      if (methodFilter === 'Cards') matchesMethod = txn.provider === 'stripe' || txn.provider === 'razorpay';
      if (methodFilter === 'UPI') matchesMethod = txn.provider === 'upi';
      if (methodFilter === 'Wallets') matchesMethod = txn.provider === 'wallet';
      
      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [transactions, searchQuery, statusFilter, methodFilter]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>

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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            
            <FilterDropdown 
              label={statusFilter} 
              options={['All Status', 'Completed', 'Pending', 'Failed', 'Refunded']} 
              onSelect={setStatusFilter} 
            />
            
            <FilterDropdown 
              label={methodFilter} 
              options={['All Methods', 'UPI', 'Cards', 'Wallets', 'Net Banking']} 
              onSelect={setMethodFilter} 
            />
            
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
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
              <div className="overflow-x-auto flex-1">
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
                    {isLoading ? (
                      <tr>
                        <td colSpan={8}>
                          <div className="flex items-center justify-center py-20">
                             <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                          </div>
                        </td>
                      </tr>
                    ) : error ? (
                      <tr>
                        <td colSpan={8}>
                          <div className="flex flex-col items-center justify-center py-20 text-center text-red-500">
                             <p>Error loading transactions.</p>
                          </div>
                        </td>
                      </tr>
                    ) : filteredTransactions.length > 0 ? (
                      filteredTransactions.map((txn: any, i: number) => {
                        const amountStr = `₹${(txn.amountPaise / 100).toLocaleString()}`;
                        const statusStr = txn.status.charAt(0).toUpperCase() + txn.status.slice(1);
                        return (
                          <tr key={txn.id} className="hover:bg-gray-50/50 transition-colors group">
                            <td className="px-8 py-5 font-black text-blue-600 cursor-pointer hover:underline">{txn.id.slice(0, 8).toUpperCase()}</td>
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-3">
                                 <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${txn.user?.fullName || txn.id}`} className="w-8 h-8 rounded-full bg-gray-100" alt="" />
                                 <div>
                                    <p className="font-bold text-gray-900">{txn.user?.fullName || 'Unknown'}</p>
                                 </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <p className="font-black text-gray-900">{txn.itemType}</p>
                            </td>
                            <td className="px-8 py-5 font-black text-gray-900">{amountStr}</td>
                            <td className="px-8 py-5">
                               <div className="flex items-center gap-2">
                                  {txn.provider === 'stripe' ? <CreditCard size={14} className="text-blue-500" /> : 
                                   txn.provider === 'upi' ? <CheckCircle2 size={14} className="text-green-500" /> :
                                   txn.provider === 'wallet' ? <Wallet size={14} className="text-orange-500" /> :
                                   <Landmark size={14} className="text-indigo-500" />}
                                  <span className="font-bold text-gray-600 capitalize">{txn.provider}</span>
                               </div>
                            </td>
                            <td className="px-8 py-5 text-center">
                              <StatusBadge status={statusStr} />
                            </td>
                            <td className="px-8 py-5">
                              <p className="font-black text-gray-900">{new Date(txn.createdAt).toLocaleDateString()}</p>
                            </td>
                            <td className="px-8 py-5 text-right">
                               <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all">
                                  <MoreVertical size={16} />
                               </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={8}>
                          <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                              <FileBox className="text-gray-300 w-8 h-8" />
                            </div>
                            <h4 className="text-base font-bold text-gray-900 mb-1">No transactions found</h4>
                            <p className="text-sm font-medium text-gray-500">Try adjusting your filters or search query.</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white shrink-0">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  Showing {filteredTransactions.length > 0 ? 1 : 0} to {filteredTransactions.length} of {transactions ? transactions.length : 0} transactions
                </p>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                  <button className="w-8 h-8 flex items-center justify-center rounded-lg font-bold text-xs bg-blue-600 text-white shadow-md">1</button>
                  <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronRight size={16} /></button>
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

function FilterDropdown({ label, options, onSelect }: { label: string, options: string[], onSelect: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  
  return (
    <div className="relative">
      <button 
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between min-w-[140px] gap-2 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all"
      >
        {label}
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-2 w-full min-w-[140px] bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden">
            {options.map(opt => (
              <button 
                key={opt}
                onClick={() => { onSelect(opt); setOpen(false); }}
                className={`w-full text-left px-4 py-2.5 text-sm font-bold hover:bg-gray-50 transition-colors ${label === opt ? 'text-blue-600 bg-blue-50/50' : 'text-gray-700'}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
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
