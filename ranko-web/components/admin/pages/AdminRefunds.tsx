"use client";

import React, { useState, useEffect } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Plus, Download, Filter, Search, ChevronDown, 
  MoreVertical, ChevronLeft, ChevronRight,
  RotateCcw, DollarSign, Clock, CheckCircle2,
  XCircle, Eye, ArrowRight, Printer, ExternalLink,
  Info, History, ShieldCheck
} from 'lucide-react';
import { adminApi } from '../../../lib/api/admin';
import { format } from 'date-fns';

export function AdminRefunds() {
  const [activeTab, setActiveTab] = useState('All Refunds');
  const [refunds, setRefunds] = useState<any[]>([]);
  const [selectedRefund, setSelectedRefund] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{type: 'success' | 'error', text: string} | null>(null);

  useEffect(() => {
    const fetchRefunds = async () => {
      try {
        const res = await adminApi.listRefunds();
        if (res.success) {
          setRefunds(res.data);
          if (res.data.length > 0) setSelectedRefund(res.data[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRefunds();
  }, []);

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
          <StatCard title="Total Refunds" value={refunds.length.toString()} sub="+0 vs last month" icon={<RotateCcw className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Total Refunded Amount" value={`₹${refunds.filter(r => r.status === 'refunded').reduce((acc, curr) => acc + (curr.amount_paise || 0), 0) / 100}`} sub="+0 vs last month" icon={<DollarSign className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Pending Requests" value="0" sub="-0 vs last month" icon={<Clock className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Approved" value={refunds.filter(r => r.status === 'refunded').length.toString()} sub="+0 vs last month" icon={<CheckCircle2 className="text-blue-600" />} color="bg-blue-50" />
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
               Select Date Range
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
                        {loading && <tr><td colSpan={9} className="text-center py-4 text-gray-400">Loading refunds...</td></tr>}
                        {!loading && refunds.map((item, i) => (
                          <tr 
                            key={item.id} 
                            onClick={() => setSelectedRefund(item)}
                            className={`hover:bg-gray-50/50 transition-colors group cursor-pointer ${selectedRefund?.id === item.id ? 'bg-blue-50/30' : ''}`}
                          >
                             <td className="px-8 py-5">
                                <div className={`w-4 h-4 rounded border border-gray-300 transition-colors ${selectedRefund?.id === item.id ? 'bg-blue-600 border-blue-600' : ''}`} />
                             </td>
                             <td className="px-4 py-5 font-black text-gray-900">{item.id.substring(0, 8).toUpperCase()}</td>
                             <td className="px-4 py-5">
                                <p className="font-bold text-gray-900 leading-tight">{format(new Date(item.created_at), 'MMM dd, yyyy')}</p>
                                <p className="text-[10px] text-gray-400 font-bold">{format(new Date(item.created_at), 'hh:mm a')}</p>
                             </td>
                             <td className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.user_email}`} className="w-8 h-8 rounded-full bg-gray-100" alt="" />
                                   <div>
                                      <p className="font-bold text-gray-900">{item.user_email?.split('@')[0] || 'Unknown'}</p>
                                      <p className="text-[10px] text-gray-400 font-bold">{item.user_email}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="px-8 py-5 text-center font-black text-blue-600 hover:underline">{item.provider_order_id}</td>
                             <td className="px-8 py-5">
                                <span className="px-2 py-0.5 bg-gray-50 text-gray-600 text-[9px] font-black uppercase tracking-widest rounded-lg border border-gray-100">{item.item_type}</span>
                             </td>
                             <td className="px-8 py-5 text-right font-black text-rose-600">-₹{item.amount_paise / 100}</td>
                             <td className="px-8 py-5 text-center">
                                <StatusBadge status={item.status === 'refunded' ? 'Approved' : 'Pending'} />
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
             {selectedRefund ? (
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Refund Details</h3>
                   <div className="flex items-center gap-2">
                      <StatusBadge status={selectedRefund.status === 'refunded' ? 'Approved' : 'Pending'} />
                      <button className="p-1.5 text-gray-300 hover:text-gray-900 transition-colors"><MoreVertical size={16} /></button>
                   </div>
                </div>

                {selectedRefund.status === 'refunded' && (
                  <div className="p-5 bg-green-50 border border-green-100 rounded-2xl mb-8 flex items-start gap-4">
                     <div className="p-2 bg-white rounded-lg text-green-600 shadow-sm shrink-0">
                        <ShieldCheck size={18} />
                     </div>
                     <div>
                        <p className="text-[11px] font-black text-green-700 uppercase tracking-tight mb-1">Refund has been approved</p>
                        <p className="text-[10px] text-green-600 font-bold leading-relaxed">This refund was processed on {format(new Date(selectedRefund.updated_at), 'MMM dd, yyyy')}.</p>
                     </div>
                  </div>
                )}

                <div className="space-y-4">
                   <DetailRow label="Refund ID" value={selectedRefund.id.substring(0, 8).toUpperCase()} isBold />
                   <DetailRow label="Status" value={selectedRefund.status === 'refunded' ? 'Approved' : 'Pending'} color={selectedRefund.status === 'refunded' ? 'text-green-600' : 'text-gray-900'} />
                   <DetailRow label="Date & Time" value={format(new Date(selectedRefund.created_at), 'MMM dd, yyyy hh:mm a')} />
                   <div className="flex justify-between items-center py-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">User</span>
                      <div className="flex items-center gap-2">
                         <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedRefund.user_email}`} className="w-6 h-6 rounded-full bg-gray-100" alt="" />
                         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">{selectedRefund.user_email?.split('@')[0]} ({selectedRefund.user_id.substring(0, 8)})</span>
                      </div>
                   </div>
                   <DetailRow label="Order ID" value={selectedRefund.provider_order_id} color="text-blue-600 font-black" />
                   <DetailRow label="Refund Type" value={selectedRefund.item_type} />
                   <DetailRow label="Payment Method" value="Razorpay" />
                   <DetailRow label="Refund Amount" value={`-₹${selectedRefund.amount_paise / 100}`} color="text-rose-600 font-black" />
                   <div className="pt-4 space-y-4 border-t border-gray-50">
                      <DetailRow label="Processed By" value="Admin (Super Admin)" avatar="Admin" />
                      <DetailRow label="Transaction ID" value={selectedRefund.provider_payment_id || '—'} />
                   </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-50">
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Timeline</h4>
                   <div className="space-y-6 relative ml-2">
                      <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-100" />
                      <TimelineItem label="Refund Requested" time={format(new Date(selectedRefund.created_at), 'MMM dd, yyyy hh:mm a')} active />
                      <TimelineItem label="Refund Approved" time={selectedRefund.status === 'refunded' ? format(new Date(selectedRefund.updated_at), 'MMM dd, yyyy hh:mm a') : 'Pending'} active={selectedRefund.status === 'refunded'} current={selectedRefund.status === 'refunded'} />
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
                {statusMsg && (
                   <div className={`mt-4 p-3 rounded-xl text-xs font-bold ${statusMsg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                     {statusMsg.text}
                   </div>
                 )}

                 {selectedRefund.status === 'paid' && (
                  <button 
                    onClick={async () => {
                      if(confirm("Are you sure you want to issue a refund for this transaction?")) {
                        setStatusMsg(null);
                        try {
                          const res = await adminApi.issueRefund({ transactionId: selectedRefund.id, reason: "Admin Approved Refund" });
                          if(res.success) {
                             setStatusMsg({ type: 'success', text: "Refund issued successfully" });
                             setTimeout(() => window.location.reload(), 1500);
                          } else {
                             setStatusMsg({ type: 'error', text: "Refund failed: " + res.error });
                          }
                        } catch (e: any) {
                          setStatusMsg({ type: 'error', text: "Failed to issue refund: " + e.message });
                        }
                      }
                    }}
                    className="w-full mt-4 flex items-center justify-center gap-2 py-3 bg-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                    Approve & Issue Refund
                  </button>
                )}
             </div>
             ) : (
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center h-[500px]">
                   <ShieldCheck className="w-12 h-12 text-gray-200 mb-4" />
                   <p className="text-sm font-bold text-gray-400">Select a refund to view details</p>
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
