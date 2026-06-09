"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  ChevronDown, Copy, Edit2, MoreVertical, 
  Trash2, Pause, Copy as DuplicateIcon, 
  TrendingUp, Users, ShoppingBag, PieChart as PieChartIcon,
  Calendar, Clock, Globe, ShieldCheck, 
  ArrowRight, Plus, Info, CheckCircle2,
  Ticket, Zap, History, X
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const performanceData = [
  { name: 'Courses', value: 771, color: '#6366F1' },
  { name: 'Test Series', value: 286, color: '#10B981' },
  { name: 'Plans / Subscriptions', value: 125, color: '#F59E0B' },
  { name: 'Other', value: 63, color: '#F43F5E' },
];

export function AdminCouponDetails() {
  const [isActive, setIsActive] = useState(true);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Coupon Details" breadcrumbs={['Dashboard', 'Finance', 'Coupons & Offers', 'WELCOME20']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Coupon Details</h2>
            <p className="text-gray-500 font-medium">View and manage coupon information and performance.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                More Actions
                <ChevronDown className="w-4 h-4 text-gray-400" />
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Edit2 className="w-4 h-4" />
                Edit Coupon
             </button>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* Basic Information */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Ticket size={18} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Basic Information</h3>
                </div>

                <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                   <div className="space-y-6">
                      <DetailRow label="Coupon Name" value="Welcome Offer" />
                      <div className="flex justify-between items-center py-1">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Coupon Code</span>
                         <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600 transition-colors group/code">
                            <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">WELCOME20</span>
                            <Copy size={12} className="text-gray-300 group-hover/code:text-blue-500" />
                         </div>
                      </div>
                      <DetailRow label="Description" value="Flat 20% off on all courses for new users." />
                      <div className="flex justify-between items-center py-1">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Discount Type</span>
                         <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-blue-100">Percentage</span>
                      </div>
                      <DetailRow label="Discount Value" value="20%" />
                   </div>
                   <div className="space-y-6">
                      <DetailRow label="Created By" value="Admin (Super Admin)" />
                      <DetailRow label="Created On" value="May 01, 2024 at 10:30 AM" />
                      <DetailRow label="Last Updated" value="May 10, 2024 at 02:15 PM" />
                      <div className="flex justify-between items-center py-1">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</span>
                         <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-green-100">Active</span>
                      </div>
                      <DetailRow label="Applicable For" value="All Users" />
                   </div>
                </div>
             </div>

             {/* Usage Summary */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                      <Zap size={18} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Usage Summary</h3>
                </div>

                <div className="grid grid-cols-5 gap-4">
                   <UsageCard label="Total Usage" value="1,245" icon={<Users size={16} />} color="bg-blue-50 text-blue-600" />
                   <UsageCard label="Usage Limit" value="Unlimited" icon={<ShieldCheck size={16} />} color="bg-purple-50 text-purple-600" />
                   <UsageCard label="Usage per User" value="Once per user" icon={<UserIcon size={16} />} color="bg-green-50 text-green-600" />
                   <UsageCard label="Remaining Usage" value="Unlimited" icon={<TrendingUp size={16} />} color="bg-orange-50 text-orange-600" />
                   <UsageCard label="Redemption Limit" value="1,000" icon={<ShoppingBag size={16} />} color="bg-rose-50 text-rose-600" />
                </div>
             </div>

             {/* Validity */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                      <Calendar size={18} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Validity</h3>
                </div>

                <div className="grid grid-cols-3 gap-8">
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-gray-50 text-gray-400 rounded-2xl"><Calendar size={20} /></div>
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Valid From</p>
                         <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">May 01, 2024 12:00 AM</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-gray-50 text-gray-400 rounded-2xl"><Calendar size={20} /></div>
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Valid Till</p>
                         <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">May 31, 2024 11:59 PM</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-gray-50 text-gray-400 rounded-2xl"><Globe size={20} /></div>
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Time Zone</p>
                         <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">(GMT +05:30) Asia/Kolkata</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-4 mt-4">
                      <div className="p-3 bg-gray-50 text-gray-400 rounded-2xl"><Clock size={20} /></div>
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Scheduled</p>
                         <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">No</p>
                      </div>
                   </div>
                </div>
             </div>

             {/* Redemption History */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-50 bg-white flex justify-between items-center">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                         <History size={18} />
                      </div>
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Redemption History</h3>
                   </div>
                </div>
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                      <thead className="bg-gray-50/30 border-b border-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                         <tr>
                            <th className="px-8 py-4 w-12">#</th>
                            <th className="px-8 py-4">Redeemed By</th>
                            <th className="px-8 py-4">User ID</th>
                            <th className="px-8 py-4">Redemption Date</th>
                            <th className="px-8 py-4">Order ID</th>
                            <th className="px-8 py-4 text-right">Discount Given (₹)</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                         {[
                            { id: 1, name: 'Priya Patel', uid: 'USR10234', date: 'May 20, 2024 at 09:15 AM', oid: 'ORD78945', disc: '259.80' },
                            { id: 2, name: 'Rahul Sharma', uid: 'USR10456', date: 'May 19, 2024 at 11:20 AM', oid: 'ORD78765', disc: '199.80' },
                            { id: 3, name: 'Ananya Singh', uid: 'USR10578', date: 'May 18, 2024 at 04:45 PM', oid: 'ORD78532', disc: '299.80' },
                         ].map(row => (
                            <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                               <td className="px-8 py-5 text-[11px] font-black text-gray-900">{row.id}</td>
                               <td className="px-8 py-5">
                                  <div className="flex items-center gap-3">
                                     <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${row.name}`} className="w-6 h-6 rounded-full bg-gray-50" alt="" />
                                     <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">{row.name}</span>
                                  </div>
                               </td>
                               <td className="px-8 py-5 text-[11px] font-black text-gray-500 uppercase tracking-tighter">{row.uid}</td>
                               <td className="px-8 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">{row.date}</td>
                               <td className="px-8 py-5 text-[11px] font-black text-gray-900 uppercase tracking-tighter">{row.oid}</td>
                               <td className="px-8 py-5 text-right text-[11px] font-black text-gray-900 tracking-tighter">₹{row.disc}</td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
                <div className="p-6 bg-white border-t border-gray-50 text-center">
                   <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center justify-center gap-2 mx-auto">
                      View All Redemptions <ArrowRight size={14} />
                   </button>
                </div>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-96 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Status & Controls</h3>
                   <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg">Active</span>
                </div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-8">This coupon is currently active and available to users.</p>
                
                <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100 mb-8">
                   <span className="text-[11px] font-black text-gray-900 uppercase tracking-widest">Active</span>
                   <button 
                      onClick={() => setIsActive(!isActive)}
                      className={`w-12 h-6 rounded-full p-1 transition-all ${isActive ? 'bg-blue-600' : 'bg-gray-200'}`}
                   >
                      <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-all ${isActive ? 'translate-x-6' : 'translate-x-0'}`} />
                   </button>
                </div>

                <div className="space-y-3">
                   <ControlButton icon={<Pause size={14} />} label="Pause Coupon" />
                   <ControlButton icon={<DuplicateIcon size={14} />} label="Duplicate Coupon" />
                   <ControlButton icon={<Trash2 size={14} />} label="Delete Coupon" color="text-rose-600 border-rose-100 bg-rose-50/30" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Performance Overview</h3>
                   <div className="flex items-center gap-1 text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-xl cursor-pointer">
                      This Month <ChevronDown size={14} />
                   </div>
                </div>

                <div className="flex items-center gap-8 mb-8">
                   <div className="h-32 w-32 relative shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                            <Pie
                               data={performanceData}
                               innerRadius={40}
                               outerRadius={60}
                               paddingAngle={5}
                               dataKey="value"
                               stroke="none"
                            >
                               {performanceData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                               ))}
                            </Pie>
                         </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className="text-sm font-black text-gray-900 leading-none">1,245</span>
                         <span className="text-[7px] font-black text-gray-400 uppercase tracking-tighter mt-0.5">Redemptions</span>
                      </div>
                   </div>
                   <div className="flex-1 space-y-2">
                      {performanceData.map(item => (
                         <div key={item.name} className="flex justify-between items-center group">
                            <div className="flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                               <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest truncate max-w-[60px]">{item.name}</span>
                            </div>
                            <span className="text-[9px] font-black text-gray-900 uppercase tracking-widest leading-none">{(item.value / 1245 * 100).toFixed(0)}% ({item.value})</span>
                         </div>
                      ))}
                   </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-50">
                   <MetricRow label="Total Discount Given" value="₹12,250.00" />
                   <MetricRow label="Avg. Discount per Redemption" value="₹9.84" />
                   <MetricRow label="Conversion Impact" value="+18.6%" color="text-green-600" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Applicable On</h3>
                <div className="space-y-4">
                   <ApplicableRow label="All Products / Courses" active />
                   <ApplicableRow label="Specific Courses" value="-" />
                   <ApplicableRow label="Specific Categories" value="-" />
                   <ApplicableRow label="Specific Plans / Subscriptions" value="-" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Notes</h3>
                </div>
                <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest italic mb-8">No notes added yet.</p>
                <button className="w-full py-3 bg-white border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 shadow-sm">
                   Add Note <Edit2 size={14} />
                </button>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function DetailRow({ label, value }: any) {
   return (
      <div className="flex justify-between items-start py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter text-right leading-tight max-w-[180px]">{value}</span>
      </div>
   );
}

function UsageCard({ label, value, icon, color }: any) {
   return (
      <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-50 flex flex-col items-center text-center group hover:bg-white hover:shadow-md transition-all">
         <div className={`p-2.5 rounded-xl mb-3 ${color} group-hover:scale-110 transition-transform`}>{icon}</div>
         <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1 leading-none">{label}</p>
         <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter leading-none">{value}</p>
      </div>
   );
}

function ControlButton({ icon, label, color = 'text-gray-700 bg-white border-gray-100' }: any) {
   return (
      <button className={`w-full flex items-center justify-center gap-3 py-3 rounded-2xl border text-[10px] font-black uppercase tracking-widest hover:shadow-sm transition-all ${color}`}>
         {icon}
         {label}
      </button>
   );
}

function MetricRow({ label, value, color = 'text-gray-900' }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <span className={`text-[11px] font-black uppercase tracking-tighter text-right ${color}`}>{value}</span>
      </div>
   );
}

function ApplicableRow({ label, value, active }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <div className="flex items-center gap-3">
            <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${active ? 'bg-blue-600 border-blue-600' : 'bg-gray-50 border-gray-200'}`}>
               {active && <CheckCircle2 size={10} className="text-white" />}
            </div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
         </div>
         {value && <span className="text-[11px] font-black text-gray-300">{value}</span>}
         {active && <CheckCircle2 size={14} className="text-green-500" />}
      </div>
   );
}

function UserIcon({ size, className }: any) {
   return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
         <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
         <circle cx="12" cy="7" r="4"></circle>
      </svg>
   );
}
