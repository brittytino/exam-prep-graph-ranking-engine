"use client";

import React, { useState, useEffect } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Download, Filter, Search, ChevronDown, 
  MoreVertical, ChevronLeft, ChevronRight,
  Ticket, DollarSign, RotateCcw, TrendingUp,
  Clock, Eye, ArrowRight, User, ShoppingBag,
  Info, CheckCircle2, XCircle
} from 'lucide-react';
import { adminApi } from '../../../lib/api/admin';
import { format } from 'date-fns';

export function AdminTransactions() {
  const [activeTab, setActiveTab] = useState('All Transactions');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedTxn, setSelectedTxn] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await adminApi.listTransactions();
        if (res.success) {
          setTransactions(res.data);
          if (res.data.length > 0) setSelectedTxn(res.data[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Transactions" breadcrumbs={['Dashboard', 'Finance', 'Coupons & Offers', 'Transactions']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Transactions</h2>
            <p className="text-gray-500 font-medium">Track and monitor all coupon and offer related transactions.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Download className="w-4 h-4 text-gray-400" />
                Export
             </button>
             <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Filter className="w-4 h-4" />
                Filter
             </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-5 gap-6 mb-8">
          <StatCard title="Total Transactions" value={transactions.length.toString()} sub="+0 vs last month" icon={<ShoppingBag className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Coupons Used" value={transactions.filter(t => t.coupon_id).length.toString()} sub="+0 vs last month" icon={<Ticket className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Total Collected" value={`₹${transactions.reduce((acc, curr) => acc + (curr.amount_paise || 0), 0) / 100}`} sub="+0 vs last month" icon={<DollarSign className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Completed" value={transactions.filter(t => t.status === 'completed' || t.status === 'captured').length.toString()} sub="+0 vs last month" icon={<RotateCcw className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Avg. Order Value" value={`₹${transactions.length > 0 ? (transactions.reduce((acc, curr) => acc + (curr.amount_paise || 0), 0) / 100 / transactions.length).toFixed(2) : 0}`} sub="+0 vs last month" icon={<TrendingUp className="text-rose-600" />} color="bg-rose-50" />
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-8 px-2 overflow-x-auto whitespace-nowrap custom-scrollbar">
          {['All Transactions', 'Coupon Redemptions', 'Discounts', 'Refunds / Adjustments'].map(tab => (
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
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search by coupon code, user or order ID..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            <FilterDropdown label="All Types" />
            <FilterDropdown label="All Status" />
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer">
               <Clock size={16} className="text-gray-400" />
               Select Date Range
               <ChevronDown size={14} className="text-gray-400 ml-2" />
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all ml-4">
            <Filter className="w-4 h-4 text-gray-400" />
            More Filters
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
                           <th className="px-8 py-5">Coupon Code</th>
                           <th className="px-8 py-5">User</th>
                           <th className="px-8 py-5 text-center">Order ID</th>
                           <th className="px-8 py-5">Type</th>
                           <th className="px-8 py-5">Amount</th>
                           <th className="px-8 py-5 text-center">Status</th>
                           <th className="px-8 py-5">Payment Method</th>
                           <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                      </thead>
                       <tbody className="divide-y divide-gray-50">
                        {loading && <tr><td colSpan={10} className="text-center py-4 text-gray-400">Loading...</td></tr>}
                        {!loading && transactions.map((item, i) => {
                          const date = item.createdAt || new Date().toISOString();
                          const amount = item.amountPaise || 0;
                          const email = item.user?.email || 'unknown@example.com';
                          const name = item.user?.fullName || 'Unknown';
                          
                          return (
                          <tr 
                            key={item.id} 
                            onClick={() => setSelectedTxn(item)}
                            className={`hover:bg-gray-50/50 transition-colors group cursor-pointer ${selectedTxn?.id === item.id ? 'bg-blue-50/30' : ''}`}
                          >
                             <td className="px-8 py-5 font-black text-gray-400">{item.id.substring(0,6)}</td>
                             <td className="px-4 py-5">
                                <p className="font-bold text-gray-900 leading-tight">{format(new Date(date), 'MMM dd, yyyy')}</p>
                                <p className="text-[10px] text-gray-400 font-bold">{format(new Date(date), 'hh:mm a')}</p>
                             </td>
                             <td className="px-8 py-5">
                                <span className="font-black text-gray-900 uppercase tracking-tight">{item.metadata?.couponCode || '—'}</span>
                             </td>
                             <td className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`} className="w-8 h-8 rounded-full bg-gray-100" alt="" />
                                   <div>
                                      <p className="font-bold text-gray-900">{name}</p>
                                      <p className="text-[10px] text-gray-400 font-bold">{email}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="px-8 py-5 text-center">
                                <p className="font-bold text-gray-900 leading-tight">#{item.referenceId || item.id.substring(0,8)}</p>
                             </td>
                             <td className="px-8 py-5">
                                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${item.metadata?.couponCode ? 'bg-indigo-50 text-indigo-600' : 'bg-gray-100 text-gray-600'}`}>
                                   {item.metadata?.couponCode ? 'Discounted' : 'Standard'}
                                </span>
                             </td>
                             <td className="px-8 py-5">
                                <p className="font-black text-gray-900 leading-none mb-1">₹{amount / 100}</p>
                                {item.metadata?.discountAmount && <p className="text-[10px] text-green-600 font-bold uppercase">-₹{(item.metadata.discountAmount || 0) / 100} off</p>}
                             </td>
                             <td className="px-8 py-5 text-center">
                                <StatusBadge status={item.status === 'paid' || item.status === 'captured' ? 'Completed' : (item.status === 'failed' ? 'Failed' : 'Pending')} />
                             </td>
                             <td className="px-8 py-5">
                                <span className="font-bold text-gray-600 text-xs">{item.paymentMethod || 'Razorpay'}</span>
                             </td>
                             <td className="px-8 py-5 text-right">
                                <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all">
                                   <MoreVertical size={16} />
                                </button>
                             </td>
                          </tr>
                          );
                        })}
                      </tbody>
                   </table>
                </div>
                <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 10 of 3,642 transactions</p>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                    {[1, 2, 3, 4, 5, '...', 365].map((p, i) => (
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
          <div className="w-96 shrink-0 space-y-6">
             {selectedTxn ? (
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Transaction Details</h3>
                   <button className="p-1.5 text-gray-300 hover:text-blue-600 transition-colors"><ArrowRight size={20} className="-rotate-45" /></button>
                </div>

                <div className="flex items-center gap-2 mb-8">
                   <StatusBadge status={selectedTxn.status === 'captured' || selectedTxn.status === 'completed' ? 'Completed' : selectedTxn.status === 'refunded' ? 'Refunded' : 'Failed'} />
                </div>

                <div className="space-y-4">
                   <DetailRow label="Transaction ID" value={selectedTxn.id.substring(0,8).toUpperCase()} isBold />
                   <DetailRow label="Date & Time" value={format(new Date(selectedTxn.created_at), 'MMM dd, yyyy hh:mm a')} />
                   <DetailRow label="Type" value={selectedTxn.item_type} />
                   <div className="flex justify-between items-center py-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Coupon Code</span>
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded">{selectedTxn.coupon_id ? selectedTxn.coupon_id.substring(0,8) : '—'}</span>
                   </div>
                   <DetailRow label="User" value={`${selectedTxn.user_email?.split('@')[0]} (${selectedTxn.user_id.substring(0,8)})`} />
                   <DetailRow label="Order ID" value={selectedTxn.provider_order_id} color="text-blue-600 hover:underline cursor-pointer" />
                   <DetailRow label="Payment Method" value="Razorpay" />
                   <DetailRow label="Order Amount" value={`₹${selectedTxn.amount_paise / 100}`} isBold />
                   <DetailRow label="Status" value={selectedTxn.status === 'captured' || selectedTxn.status === 'completed' ? 'Completed' : selectedTxn.status === 'refunded' ? 'Refunded' : 'Failed'} color={selectedTxn.status === 'captured' || selectedTxn.status === 'completed' ? 'text-green-600' : 'text-gray-900'} />
                   <DetailRow label="Provider Payment ID" value={selectedTxn.provider_payment_id || '—'} />
                </div>

                <div className="mt-8 pt-8 border-t border-gray-50 space-y-3">
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Quick Actions</h4>
                   <QuickAction icon={<ShoppingBag size={14} />} label="View Order" />
                   <QuickAction icon={<User size={14} />} label="View User" />
                   <QuickAction icon={<Ticket size={14} />} label="View Coupon Details" />
                   <div className="h-px bg-gray-50 my-2" />
                   <QuickAction icon={<RotateCcw size={14} />} label="Issue Refund / Adjust" color="rose" />
                </div>
             </div>
             ) : (
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center h-[500px]">
                   <ShoppingBag className="w-12 h-12 text-gray-200 mb-4" />
                   <p className="text-sm font-bold text-gray-400">Select a transaction to view details</p>
                </div>
             )}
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
    'Completed': 'bg-green-50 text-green-600 border-green-100',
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

function DetailRow({ label, value, color = 'text-gray-900', isBold }: any) {
   return (
      <div className="flex justify-between items-start py-1.5">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <span className={`text-[11px] ${isBold ? 'font-black' : 'font-bold'} uppercase tracking-tighter ${color} text-right leading-tight max-w-[180px]`}>{value}</span>
      </div>
   );
}

function QuickAction({ icon, label, color = 'blue' }: any) {
   return (
     <button className={`w-full flex items-center justify-between p-3.5 bg-white border border-gray-50 rounded-2xl hover:border-${color}-100 hover:shadow-sm transition-all group text-left`}>
        <div className="flex items-center gap-3">
           <div className={`p-2 bg-gray-50 rounded-lg group-hover:scale-110 transition-transform ${color === 'rose' ? 'text-rose-500' : 'text-blue-500'}`}>
              {icon}
           </div>
           <p className={`text-[10px] font-black uppercase tracking-widest leading-none ${color === 'rose' ? 'text-rose-600' : 'text-gray-900'}`}>{label}</p>
        </div>
        <ArrowRight size={14} className={`text-gray-300 group-hover:translate-x-0.5 transition-all ${color === 'rose' ? 'group-hover:text-rose-500' : 'group-hover:text-blue-500'}`} />
     </button>
   );
 }
