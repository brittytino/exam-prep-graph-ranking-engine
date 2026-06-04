"use client";

import React, { useState, useEffect } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Plus, Search, Filter, ChevronDown, Calendar, 
  MoreVertical, ChevronLeft, ChevronRight,
  Ticket, CheckCircle2, RotateCcw, DollarSign,
  TrendingUp, TrendingDown, Clock, Copy,
  ArrowRight, BarChart2, Info, Edit3
} from 'lucide-react';
import { adminApi } from '../../../lib/api/admin';
import { format } from 'date-fns';

export function AdminCoupons() {
  const [activeTab, setActiveTab] = useState('All Coupons');
  const [coupons, setCoupons] = useState<any[]>([]);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await adminApi.listCoupons();
        if (res.success) {
          setCoupons(res.data);
          if (res.data.length > 0) setSelectedCoupon(res.data[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Coupons & Offers" breadcrumbs={['Dashboard', 'Finance', 'Coupons & Offers']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Coupons & Offers <span className="text-gray-400 font-medium text-lg ml-2">(Admin)</span></h2>
            <p className="text-gray-500 font-medium">Create, manage, and track all coupons and offers.</p>
          </div>
          <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
            <Plus className="w-4 h-4" />
            Create Coupon
          </button>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-5 gap-6 mb-8">
          <StatCard title="Total Coupons" value={coupons.length.toString()} sub="+0 this month" icon={<Ticket className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Active Coupons" value={coupons.filter(c => c.isActive).length.toString()} sub="" icon={<CheckCircle2 className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Total Redemptions" value="0" sub="+0 vs last month" icon={<RotateCcw className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Total Discount Given" value="₹0" sub="+0 vs last month" icon={<DollarSign className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Expired Coupons" value={coupons.filter(c => !c.isActive).length.toString()} sub="" icon={<Clock className="text-rose-600" />} color="bg-rose-50" />
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-8 px-2">
          {['All Coupons', 'Active', 'Scheduled', 'Expired', 'Draft'].map(tab => (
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
                placeholder="Search coupons..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
            <FilterDropdown label="All Status" />
            <FilterDropdown label="All Types" />
            <FilterDropdown label="All Categories" />
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer">
               <Calendar size={16} className="text-gray-400" />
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
                           <th className="px-8 py-5">Coupon Code</th>
                           <th className="px-8 py-5">Type</th>
                           <th className="px-8 py-5">Discount</th>
                           <th className="px-8 py-5 text-center">Usage</th>
                           <th className="px-8 py-5">Redemptions</th>
                           <th className="px-8 py-5 text-center">Status</th>
                           <th className="px-8 py-5">Validity</th>
                           <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {loading && <tr><td colSpan={8} className="text-center py-4 text-gray-400">Loading coupons...</td></tr>}
                        {!loading && coupons.map((item, i) => (
                          <tr 
                            key={i} 
                            onClick={() => setSelectedCoupon(item)}
                            className={`hover:bg-gray-50/50 transition-colors group cursor-pointer ${selectedCoupon?.id === item.id ? 'bg-blue-50/30' : ''}`}
                          >
                             <td className="px-8 py-5">
                                <div>
                                   <p className="font-black text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{item.code}</p>
                                   <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Percentage</p>
                                </div>
                             </td>
                             <td className="px-8 py-5">
                                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest bg-blue-50 text-blue-600`}>
                                   Percentage
                                </span>
                             </td>
                             <td className="px-8 py-5">
                                <p className="font-black text-gray-900">{item.discountPercent}% OFF</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.maxDiscount ? `Max ₹${item.maxDiscount/100}` : 'No Max'}</p>
                             </td>
                             <td className="px-8 py-5 text-center">
                                <p className="font-black text-gray-900 uppercase tracking-tighter">{item.usageLimit ?? 'Unlimited'}</p>
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">usage limit</p>
                             </td>
                             <td className="px-8 py-5">
                                <p className="font-black text-gray-900">{item.usageCount}</p>
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">used</p>
                             </td>
                             <td className="px-8 py-5 text-center">
                                <StatusBadge status={item.isActive ? 'Active' : 'Expired'} />
                             </td>
                             <td className="px-8 py-5">
                                <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-relaxed">
                                   {item.expiresAt ? format(new Date(item.expiresAt), 'MMM dd, yyyy') : 'No Expiry'}
                                </p>
                             </td>
                             <td className="px-8 py-5 text-right">
                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                   <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Edit3 size={16} /></button>
                                   <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"><MoreVertical size={16} /></button>
                                </div>
                             </td>
                          </tr>
                        ))}
                      </tbody>
                   </table>
                </div>
                <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing {coupons.length} coupons</p>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronRight size={16} /></button>
                  </div>
                </div>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-96 shrink-0 space-y-6">
             {selectedCoupon ? (
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Coupon Details</h3>
                   <div className="flex items-center gap-2">
                      <StatusBadge status={selectedCoupon.isActive ? 'Active' : 'Expired'} />
                      <button className="p-1.5 text-gray-300 hover:text-gray-900 transition-colors"><MoreVertical size={16} /></button>
                   </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-2xl border border-dashed border-gray-200 mb-8 flex justify-between items-center">
                   <div>
                      <p className="text-xl font-black text-gray-900 tracking-widest">{selectedCoupon.code}</p>
                   </div>
                   <div className="flex items-center gap-4">
                      <div className="text-right">
                         <p className="text-lg font-black text-blue-600 uppercase tracking-tighter">{selectedCoupon.discountPercent}% OFF</p>
                         <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Percentage</p>
                      </div>
                      <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-white rounded-lg transition-all"><Copy size={16} /></button>
                   </div>
                </div>

                <div className="space-y-4">
                   <DetailRow label="Coupon Code" value={selectedCoupon.code} />
                   <DetailRow label="Discount Type" value="Percentage" />
                   <DetailRow label="Discount Value" value={`${selectedCoupon.discountPercent}%`} />
                   <DetailRow label="Maximum Discount" value={selectedCoupon.maxDiscount ? `₹${selectedCoupon.maxDiscount/100}` : 'No Max'} />
                   <DetailRow label="Usage Limit" value={selectedCoupon.usageLimit ?? 'Unlimited'} />
                   <DetailRow label="Total Redemptions" value={selectedCoupon.usageCount} />
                   <DetailRow label="Created On" value={format(new Date(selectedCoupon.createdAt), 'MMM dd, yyyy')} />
                   <DetailRow label="Valid Till" value={selectedCoupon.expiresAt ? format(new Date(selectedCoupon.expiresAt), 'MMM dd, yyyy') : 'No Expiry'} />
                </div>

                <div className="mt-8 pt-8 border-t border-gray-50">
                   <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-6">Performance Overview</h4>
                   <div className="space-y-6">
                      <MetricItem icon={<RotateCcw size={14} />} label="Redemptions" value={selectedCoupon.usageCount} sub="Times used" color="blue" />
                      <MetricItem icon={<DollarSign size={14} />} label="Discount Given" value="—" sub="N/A" color="green" />
                      <MetricItem icon={<TrendingUp size={14} />} label="Avg. Order Value" value="—" sub="N/A" color="orange" />
                   </div>
                </div>

                <button className="w-full mt-8 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100">
                   View Full Report <BarChart2 size={14} />
                </button>
             </div>
             ) : (
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center h-[500px]">
                   <Ticket className="w-12 h-12 text-gray-200 mb-4" />
                   <p className="text-sm font-bold text-gray-400">Select a coupon to view details</p>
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
    'Active': 'bg-green-50 text-green-600 border-green-100',
    'Scheduled': 'bg-blue-50 text-blue-600 border-blue-100',
    'Expired': 'bg-rose-50 text-rose-600 border-rose-100',
    'Draft': 'bg-gray-50 text-gray-400 border-gray-200',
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

function DetailRow({ label, value }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
         <span className="text-[11px] font-black uppercase tracking-tighter text-gray-900 leading-tight text-right">{value}</span>
      </div>
   );
}

function MetricItem({ icon, label, value, sub, color }: any) {
   const styles: any = {
      blue: 'bg-blue-50 text-blue-600',
      green: 'bg-green-50 text-green-600',
      orange: 'bg-orange-50 text-orange-600',
   };
   return (
      <div className="flex items-center gap-4 group">
         <div className={`p-3 rounded-2xl ${styles[color]} group-hover:scale-110 transition-transform shadow-sm border border-white`}>
            {icon}
         </div>
         <div>
            <div className="flex items-center gap-2">
               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
            </div>
            <p className="text-sm font-black text-gray-900 leading-none mb-0.5">{value}</p>
            <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest">{sub}</p>
         </div>
      </div>
   )
}
