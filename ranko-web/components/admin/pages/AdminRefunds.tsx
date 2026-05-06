"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Plus, Download, Filter, Search, ChevronDown, 
  MoreVertical, ChevronLeft, ChevronRight,
  RotateCcw, DollarSign, Clock, CheckCircle2,
  XCircle, Eye, ArrowRight, Printer, ExternalLink,
  Info, History, ShieldCheck
} from 'lucide-react';

const refunds = [
  { id: 'RFD12578', date: 'May 20, 2024 09:15 AM', user: 'Priya Patel', userId: 'USR10234', email: 'priyap@example.com', orderId: 'ORD78945', type: 'Coupon Redemption', amount: '-₹259.80', status: 'Approved' },
  { id: 'RFD12577', date: 'May 19, 2024 11:20 AM', user: 'Rahul Sharma', userId: 'USR10456', email: 'rahuls@example.com', orderId: 'ORD78765', type: 'Coupon Redemption', amount: '-₹199.80', status: 'Approved' },
  { id: 'RFD12576', date: 'May 18, 2024 04:45 PM', user: 'Ananya Singh', userId: 'USR10578', email: 'ananyas@example.com', orderId: 'ORD78532', type: 'Coupon Redemption', amount: '-₹134.85', status: 'Pending' },
  { id: 'RFD12575', date: 'May 18, 2024 02:10 PM', user: 'Rohan Verma', userId: 'USR10623', email: 'rohanv@example.com', orderId: 'ORD78421', type: 'Coupon Redemption', amount: '-₹278.20', status: 'Approved' },
  { id: 'RFD12574', date: 'May 17, 2024 10:05 AM', user: 'Neha Kapoor', userId: 'USR10789', email: 'nehak@example.com', orderId: 'ORD78214', type: 'Coupon Redemption', amount: '-₹187.50', status: 'Declined' },
  { id: 'RFD12573', date: 'May 16, 2024 08:30 PM', user: 'Karan Mehta', userId: 'USR10877', email: 'karanm@example.com', orderId: 'ORD78001', type: 'Free Shipping', amount: '-₹49.00', status: 'Approved' },
  { id: 'RFD12572', date: 'May 16, 2024 03:25 PM', user: 'Ishita Joshi', userId: 'USR10932', email: 'ishitaj@example.com', orderId: 'ORD77928', type: 'Coupon Redemption', amount: '-₹399.60', status: 'Pending' },
  { id: 'RFD12571', date: 'May 15, 2024 01:12 PM', user: 'Arjun Nair', userId: 'USR11001', email: 'arjunn@example.com', orderId: 'ORD77790', type: 'Coupon Redemption', amount: '-₹260.00', status: 'Approved' },
  { id: 'RFD12570', date: 'May 14, 2024 07:40 PM', user: 'Simran Kaur', userId: 'USR11111', email: 'simrank@example.com', orderId: 'ORD77645', type: 'Coupon Redemption', amount: '-₹89.90', status: 'Declined' },
  { id: 'RFD12569', date: 'May 14, 2024 11:05 AM', user: 'Vivek Singh', userId: 'USR11223', email: 'viveks@example.com', orderId: 'ORD77488', type: 'Coupon Redemption', amount: '-₹250.00', status: 'Approved' },
];

export function AdminRefunds() {
  const [activeTab, setActiveTab] = useState('All Refunds');
  const [selectedRefund, setSelectedRefund] = useState(refunds[0]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Refunds" breadcrumbs={['Dashboard', 'Finance', 'Refunds']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Refunds</h2>
            <p className="text-gray-500 font-medium">Manage and track all refund and adjustment requests.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Download className="w-4 h-4 text-gray-400" />
                Export
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Plus className="w-4 h-4" />
                New Refund
             </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Refunds" value="1,245" sub="+16.7% vs last month" icon={<RotateCcw className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Total Refunded Amount" value="₹8,45,320" sub="+18.9% vs last month" icon={<DollarSign className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Pending Requests" value="32" sub="-5.2% vs last month" icon={<Clock className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Approved" value="1,098" sub="+15.3% vs last month" icon={<CheckCircle2 className="text-blue-600" />} color="bg-blue-50" />
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-8 px-2 overflow-x-auto whitespace-nowrap custom-scrollbar">
          {['All Refunds', 'Pending', 'Approved', 'Declined', 'Partial Refunds'].map(tab => (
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
                placeholder="Search by user, order ID, refund ID..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            <FilterDropdown label="All Types" />
            <FilterDropdown label="All Payment Methods" />
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer">
               <Clock size={16} className="text-gray-400" />
               May 01, 2024 - May 31, 2024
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
                           <th className="px-8 py-5 w-10">
                              <div className="w-4 h-4 rounded border border-gray-300" />
                           </th>
                           <th className="px-4 py-5">Refund ID</th>
                           <th className="px-4 py-5">Date & Time</th>
                           <th className="px-8 py-5">User</th>
                           <th className="px-8 py-5 text-center">Order ID</th>
                           <th className="px-8 py-5">Type</th>
                           <th className="px-8 py-5 text-right">Amount</th>
                           <th className="px-8 py-5 text-center">Status</th>
                           <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {refunds.map((item, i) => (
                          <tr 
                            key={item.id} 
                            onClick={() => setSelectedRefund(item)}
                            className={`hover:bg-gray-50/50 transition-colors group cursor-pointer ${selectedRefund.id === item.id ? 'bg-blue-50/30' : ''}`}
                          >
                             <td className="px-8 py-5">
                                <div className={`w-4 h-4 rounded border border-gray-300 transition-colors ${selectedRefund.id === item.id ? 'bg-blue-600 border-blue-600' : ''}`} />
                             </td>
                             <td className="px-4 py-5 font-black text-gray-900">{item.id}</td>
                             <td className="px-4 py-5">
                                <p className="font-bold text-gray-900 leading-tight">{item.date.split(' ').slice(0,3).join(' ')}</p>
                                <p className="text-[10px] text-gray-400 font-bold">{item.date.split(' ').slice(3).join(' ')}</p>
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
                             <td className="px-8 py-5 text-center font-black text-blue-600 hover:underline">{item.orderId}</td>
                             <td className="px-8 py-5">
                                <span className="px-2 py-0.5 bg-gray-50 text-gray-600 text-[9px] font-black uppercase tracking-widest rounded-lg border border-gray-100">{item.type}</span>
                             </td>
                             <td className="px-8 py-5 text-right font-black text-rose-600">{item.amount}</td>
                             <td className="px-8 py-5 text-center">
                                <StatusBadge status={item.status} />
                             </td>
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
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 10 of 1,245 refunds</p>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                    {[1, 2, 3, 4, 5, '...', 125].map((p, i) => (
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
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Refund Details</h3>
                   <div className="flex items-center gap-2">
                      <StatusBadge status={selectedRefund.status} />
                      <button className="p-1.5 text-gray-300 hover:text-gray-900 transition-colors"><MoreVertical size={16} /></button>
                   </div>
                </div>

                {selectedRefund.status === 'Approved' && (
                  <div className="p-5 bg-green-50 border border-green-100 rounded-2xl mb-8 flex items-start gap-4">
                     <div className="p-2 bg-white rounded-lg text-green-600 shadow-sm shrink-0">
                        <ShieldCheck size={18} />
                     </div>
                     <div>
                        <p className="text-[11px] font-black text-green-700 uppercase tracking-tight mb-1">Refund has been approved</p>
                        <p className="text-[10px] text-green-600 font-bold leading-relaxed">This refund was processed on May 20, 2024 at 10:30 AM.</p>
                     </div>
                  </div>
                )}

                <div className="space-y-4">
                   <DetailRow label="Refund ID" value={selectedRefund.id} isBold />
                   <DetailRow label="Status" value={selectedRefund.status} color={selectedRefund.status === 'Approved' ? 'text-green-600' : 'text-gray-900'} />
                   <DetailRow label="Date & Time" value={selectedRefund.date} />
                   <div className="flex justify-between items-center py-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">User</span>
                      <div className="flex items-center gap-2">
                         <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedRefund.user}`} className="w-6 h-6 rounded-full bg-gray-100" alt="" />
                         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">{selectedRefund.user} ({selectedRefund.userId})</span>
                      </div>
                   </div>
                   <DetailRow label="Order ID" value={selectedRefund.orderId} color="text-blue-600 font-black" />
                   <DetailRow label="Refund Type" value={selectedRefund.type} />
                   <div className="flex justify-between items-center py-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Coupon Code</span>
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded">WELCOME20</span>
                   </div>
                   <DetailRow label="Payment Method" value="Razorpay" />
                   <DetailRow label="Refund Amount" value={selectedRefund.amount} color="text-rose-600 font-black" />
                   <div className="py-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Reason</span>
                      <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter text-right">Customer requested a refund</p>
                   </div>
                   <div className="py-2 border-t border-gray-50">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Notes</span>
                      <p className="text-[10px] text-gray-500 font-bold leading-relaxed bg-gray-50 p-3 rounded-xl">User was not able to apply the coupon due to technical issue.</p>
                   </div>
                   <div className="pt-4 space-y-4 border-t border-gray-50">
                      <DetailRow label="Processed By" value="Admin (Super Admin)" avatar="Admin" />
                      <DetailRow label="Processed On" value="May 20, 2024 10:30 AM" />
                      <DetailRow label="Transaction ID" value="pay_Rz8X9dYJ2s7Kq1" />
                   </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-50">
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Timeline</h4>
                   <div className="space-y-6 relative ml-2">
                      <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-100" />
                      <TimelineItem label="Refund Requested" time="May 20, 2024 09:15 AM" active />
                      <TimelineItem label="Refund Approved" time="May 20, 2024 10:25 AM" active />
                      <TimelineItem label="Refund Processed" time="May 20, 2024 10:30 AM" current />
                   </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4">
                   <button className="flex items-center justify-center gap-2 py-3 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all">
                      View Order <ExternalLink size={14} />
                   </button>
                   <button className="flex items-center justify-center gap-2 py-3 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all">
                      Print Receipt <Printer size={14} />
                   </button>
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
    'Approved': 'bg-green-50 text-green-600 border-green-100',
    'Pending': 'bg-orange-50 text-orange-600 border-orange-100',
    'Declined': 'bg-rose-50 text-rose-600 border-rose-100',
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

function DetailRow({ label, value, color = 'text-gray-900', isBold, avatar }: any) {
   return (
      <div className="flex justify-between items-start py-1.5">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <div className="flex items-center gap-2 justify-end">
            {avatar && <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatar}`} className="w-5 h-5 rounded-full bg-gray-100" alt="" />}
            <span className={`text-[11px] ${isBold ? 'font-black' : 'font-bold'} uppercase tracking-tighter ${color} text-right leading-tight max-w-[180px]`}>{value}</span>
         </div>
      </div>
   );
}

function TimelineItem({ label, time, active, current }: any) {
   return (
      <div className="flex items-center gap-4 group">
         <div className={`w-4 h-4 rounded-full border-2 bg-white shrink-0 z-10 transition-all ${
            current ? 'border-blue-600 shadow-[0_0_0_4px_rgba(37,99,235,0.1)]' : 
            active ? 'border-green-500 bg-green-500' : 
            'border-gray-200'
         }`}>
            {active && !current && <CheckCircle2 size={12} className="text-white" />}
         </div>
         <div className="flex-1">
            <p className={`text-[10px] font-black uppercase tracking-widest leading-none mb-1 ${current ? 'text-blue-600' : 'text-gray-900'}`}>{label}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase">{time}</p>
         </div>
      </div>
   );
}
