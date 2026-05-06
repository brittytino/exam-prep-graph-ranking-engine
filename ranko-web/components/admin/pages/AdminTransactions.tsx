"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Download, Filter, Search, ChevronDown, 
  MoreVertical, ChevronLeft, ChevronRight,
  Ticket, DollarSign, RotateCcw, TrendingUp,
  Clock, Eye, ArrowRight, User, ShoppingBag,
  Info, CheckCircle2, XCircle
} from 'lucide-react';

const transactions = [
  { id: 1, date: 'May 20, 2024 09:15 AM', code: 'WELCOME20', user: 'Priya Patel', userId: 'USR10234', orderId: 'ORD78945', type: 'Coupon Redemption', discount: '-₹259.80', status: 'Completed', method: 'Razorpay' },
  { id: 2, date: 'May 19, 2024 11:20 AM', code: 'RANKO100', user: 'Rahul Sharma', userId: 'USR10456', orderId: 'ORD78765', type: 'Coupon Redemption', discount: '-₹199.80', status: 'Completed', method: 'Razorpay' },
  { id: 3, date: 'May 18, 2024 04:45 PM', code: 'EXTRA15', user: 'Ananya Singh', userId: 'USR10578', orderId: 'ORD78532', type: 'Coupon Redemption', discount: '-₹134.85', status: 'Completed', method: 'UPI' },
  { id: 4, date: 'May 18, 2024 02:10 PM', code: 'WELCOME20', user: 'Rohan Verma', userId: 'USR10623', orderId: 'ORD78421', type: 'Coupon Redemption', discount: '-₹278.20', status: 'Completed', method: 'Credit Card' },
  { id: 5, date: 'May 17, 2024 10:05 AM', code: 'SUMMER25', user: 'Neha Kapoor', userId: 'USR10789', orderId: 'ORD78214', type: 'Coupon Redemption', discount: '-₹187.50', status: 'Completed', method: 'Razorpay' },
  { id: 6, date: 'May 16, 2024 08:30 PM', code: 'FREESHIP', user: 'Karan Mehta', userId: 'USR10877', orderId: 'ORD78001', type: 'Free Shipping', discount: '-₹49.00', status: 'Completed', method: 'COD' },
  { id: 7, date: 'May 16, 2024 03:25 PM', code: 'RANKO200', user: 'Ishita Joshi', userId: 'USR10932', orderId: 'ORD77928', type: 'Coupon Redemption', discount: '-₹399.60', status: 'Failed', method: 'Razorpay' },
  { id: 8, date: 'May 15, 2024 01:12 PM', code: 'WELCOME20', user: 'Arjun Nair', userId: 'USR11001', orderId: 'ORD77790', type: 'Coupon Redemption', discount: '-₹260.00', status: 'Completed', method: 'UPI' },
  { id: 9, date: 'May 14, 2024 07:40 PM', code: 'HOLIDAY10', user: 'Simran Kaur', userId: 'USR11111', orderId: 'ORD77645', type: 'Coupon Redemption', discount: '-₹89.90', status: 'Completed', method: 'Credit Card' },
  { id: 10, date: 'May 14, 2024 11:05 AM', code: 'WELCOME20', user: 'Vivek Singh', userId: 'USR11223', orderId: 'ORD77488', type: 'Coupon Redemption', discount: '-₹250.00', status: 'Refunded', method: 'Razorpay' },
];

export function AdminTransactions() {
  const [activeTab, setActiveTab] = useState('All Transactions');
  const [selectedTxn, setSelectedTxn] = useState(transactions[0]);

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
          <StatCard title="Total Transactions" value="3,642" sub="+18.6% vs last month" icon={<ShoppingBag className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Coupons Used" value="2,145" sub="+15.2% vs last month" icon={<Ticket className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Discount Given" value="₹24,58,320" sub="+21.4% vs last month" icon={<DollarSign className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Redemptions" value="2,987" sub="+17.8% vs last month" icon={<RotateCcw className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Avg. Discount per Order" value="₹186.45" sub="+9.3% vs last month" icon={<TrendingUp className="text-rose-600" />} color="bg-rose-50" />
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
               May 01, 2024 - May 31, 2024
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
                           <th className="px-8 py-5">Discount</th>
                           <th className="px-8 py-5 text-center">Status</th>
                           <th className="px-8 py-5">Payment Method</th>
                           <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {transactions.map((item, i) => (
                          <tr 
                            key={item.id} 
                            onClick={() => setSelectedTxn(item)}
                            className={`hover:bg-gray-50/50 transition-colors group cursor-pointer ${selectedTxn.id === item.id ? 'bg-blue-50/30' : ''}`}
                          >
                             <td className="px-8 py-5 font-black text-gray-400">{item.id}</td>
                             <td className="px-4 py-5">
                                <p className="font-bold text-gray-900 leading-tight">{item.date.split(' ').slice(0,3).join(' ')}</p>
                                <p className="text-[10px] text-gray-400 font-bold">{item.date.split(' ').slice(3).join(' ')}</p>
                             </td>
                             <td className="px-8 py-5">
                                <span className="font-black text-gray-900 uppercase tracking-tight">{item.code}</span>
                             </td>
                             <td className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.user}`} className="w-8 h-8 rounded-full bg-gray-100" alt="" />
                                   <div>
                                      <p className="font-bold text-gray-900">{item.user}</p>
                                      <p className="text-[10px] text-gray-400 font-bold">{item.userId}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="px-8 py-5 text-center">
                                <span className="font-black text-gray-900 uppercase tracking-tighter">{item.orderId}</span>
                             </td>
                             <td className="px-8 py-5">
                                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                   item.type.includes('Redemption') ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                                }`}>{item.type}</span>
                             </td>
                             <td className="px-8 py-5 font-black text-rose-600">{item.discount}</td>
                             <td className="px-8 py-5 text-center">
                                <StatusBadge status={item.status} />
                             </td>
                             <td className="px-8 py-5 font-bold text-gray-600">{item.method}</td>
                             <td className="px-8 py-5 text-right">
                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                   <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Eye size={16} /></button>
                                   <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"><MoreVertical size={16} /></button>
                                </div>
                             </td>
                          </tr>
                        ))}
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
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Transaction Details</h3>
                   <button className="p-1.5 text-gray-300 hover:text-blue-600 transition-colors"><ArrowRight size={20} className="-rotate-45" /></button>
                </div>

                <div className="flex items-center gap-2 mb-8">
                   <StatusBadge status={selectedTxn.status} />
                </div>

                <div className="space-y-4">
                   <DetailRow label="Transaction ID" value="TXN12873" isBold />
                   <DetailRow label="Date & Time" value={selectedTxn.date} />
                   <DetailRow label="Type" value={selectedTxn.type} />
                   <div className="flex justify-between items-center py-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Coupon Code</span>
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded">{selectedTxn.code}</span>
                   </div>
                   <DetailRow label="User" value={`${selectedTxn.user} (${selectedTxn.userId})`} />
                   <DetailRow label="Order ID" value={selectedTxn.orderId} color="text-blue-600 hover:underline cursor-pointer" />
                   <DetailRow label="Payment Method" value={selectedTxn.method} />
                   <DetailRow label="Discount Applied" value={selectedTxn.discount} color="text-rose-600" />
                   <DetailRow label="Order Amount" value="₹1,299.00" isBold />
                   <DetailRow label="Final Amount" value="₹1,039.20" isBold />
                   <DetailRow label="Status" value={selectedTxn.status} color={selectedTxn.status === 'Completed' ? 'text-green-600' : 'text-gray-900'} />
                   <DetailRow label="IP Address" value="103.21.244.XX" />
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
