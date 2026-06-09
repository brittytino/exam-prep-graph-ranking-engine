"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  ChevronDown, Save, X, Calendar, 
  Info, Clock, Globe, ShieldCheck, 
  Zap, Ticket, Smartphone, CreditCard,
  ArrowRight, Plus, Copy, Monitor
} from 'lucide-react';

export function AdminCreateCoupon() {
  const [discountType, setDiscountType] = useState('Percentage');
  const [couponCode, setCouponCode] = useState('SUMMER25');
  const [couponName, setCouponName] = useState('Summer Special Offer');
  const [discountValue, setDiscountValue] = useState('25');
  const [description, setDescription] = useState('Get 25% off on all courses this summer.');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Create Coupon" breadcrumbs={['Dashboard', 'Finance', 'Coupons & Offers', 'Create Coupon']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Create Coupon</h2>
            <p className="text-gray-500 font-medium">Add a new coupon or offer for your users.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                Cancel
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Save className="w-4 h-4" />
                Save Coupon
             </button>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* Coupon Information */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Coupon Information</h3>
                <div className="grid grid-cols-2 gap-8">
                   <div className="space-y-6">
                      <div className="space-y-2">
                         <Label required>Coupon Code</Label>
                         <input 
                            type="text" 
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all" 
                         />
                         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">This is the code users will apply at checkout.</p>
                      </div>
                      <div className="space-y-2">
                         <Label required>Coupon Name</Label>
                         <input 
                            type="text" 
                            value={couponName}
                            onChange={(e) => setCouponName(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold focus:outline-none" 
                         />
                         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Internal name for this coupon.</p>
                      </div>
                      <div className="space-y-2">
                         <Label>Description</Label>
                         <textarea 
                            rows={3} 
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold resize-none focus:outline-none" 
                         />
                         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">This description will be shown to users.</p>
                      </div>
                   </div>
                   <div className="space-y-6">
                      <div className="space-y-2">
                         <Label required>Discount Type</Label>
                         <div className="relative">
                            <select 
                               value={discountType}
                               onChange={(e) => setDiscountType(e.target.value)}
                               className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold appearance-none"
                            >
                               <option>Percentage</option>
                               <option>Fixed Amount</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         </div>
                      </div>
                      <div className="space-y-2">
                         <Label required>Discount Value</Label>
                         <div className="relative">
                            <input 
                               type="text" 
                               value={discountValue}
                               onChange={(e) => setDiscountValue(e.target.value)}
                               className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black focus:outline-none" 
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-400 uppercase">{discountType === 'Percentage' ? '%' : '₹'}</div>
                         </div>
                         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Enter a value between 1 and 100.</p>
                      </div>
                      <div className="space-y-2">
                         <Label>Max Discount (Optional)</Label>
                         <div className="relative">
                            <input type="text" placeholder="750" className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black focus:outline-none" />
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-400 uppercase">₹</div>
                         </div>
                         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Maximum discount amount per order.</p>
                      </div>
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-8">
                {/* Usage & Limits */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Usage & Limits</h3>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <Label>Usage Limit (Total)</Label>
                         <input type="text" defaultValue="1000" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold" />
                         <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">Total number of times this coupon can be used.</p>
                      </div>
                      <div className="space-y-2">
                         <Label>Usage Limit (Per User)</Label>
                         <input type="text" defaultValue="1" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold" />
                         <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">How many times a single user can use this coupon.</p>
                      </div>
                      <div className="space-y-2">
                         <Label>Minimum Order Value</Label>
                         <div className="relative">
                            <input type="text" defaultValue="299" className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold" />
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-400">₹</div>
                         </div>
                         <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">Minimum cart value to apply this coupon.</p>
                      </div>
                      <div className="space-y-2">
                         <Label>Applicable On</Label>
                         <div className="relative">
                            <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold appearance-none">
                               <option>All Courses</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         </div>
                         <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">Choose where this coupon can be applied.</p>
                      </div>
                   </div>
                </div>

                {/* Validity */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Validity</h3>
                   <div className="grid grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                         <Label required>Start Date</Label>
                         <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" defaultValue="Jun 01, 2024" className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest" />
                         </div>
                      </div>
                      <div className="space-y-2 pt-[22px]">
                         <div className="relative">
                            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" defaultValue="12:00 AM" className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest" />
                         </div>
                      </div>
                      <div className="space-y-2">
                         <Label required>End Date</Label>
                         <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" defaultValue="Jun 30, 2024" className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest" />
                         </div>
                      </div>
                      <div className="space-y-2 pt-[22px]">
                         <div className="relative">
                            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" defaultValue="11:59 PM" className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest" />
                         </div>
                      </div>
                   </div>
                   <div className="space-y-2">
                      <Label>Time Zone</Label>
                      <div className="relative">
                         <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         <select className="w-full pl-11 pr-10 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black appearance-none">
                            <option>(GMT+05:30) Asia/Kolkata</option>
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-8">
                {/* Eligibility */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Eligibility</h3>
                   <div className="grid grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                         <Label>User Eligibility</Label>
                         <div className="relative">
                            <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold appearance-none">
                               <option>All Users</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         </div>
                         <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">Select eligible users for this coupon.</p>
                      </div>
                      <div className="space-y-2">
                         <Label>User Segment <span className="text-gray-300 font-medium lowercase">(Optional)</span></Label>
                         <div className="relative">
                            <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold appearance-none">
                               <option>Select Segment</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         </div>
                         <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">Apply to specific user segment.</p>
                      </div>
                   </div>
                   <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                      <div>
                         <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none mb-1">Exclude Other Coupons</p>
                         <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest leading-none">Prevent users from applying other coupons with this one.</p>
                      </div>
                      <button className="w-10 h-5 bg-gray-200 rounded-full p-1 transition-all"><div className="w-3 h-3 bg-white rounded-full shadow-sm" /></button>
                   </div>
                </div>

                {/* Additional Settings */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Additional Settings</h3>
                   <div className="space-y-6">
                      <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                         <div>
                            <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none mb-1">Stackable with other coupons</p>
                            <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest leading-none">Allow this coupon to be used with other coupons.</p>
                         </div>
                         <button className="w-10 h-5 bg-gray-200 rounded-full p-1 transition-all"><div className="w-3 h-3 bg-white rounded-full shadow-sm" /></button>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-blue-50/30 rounded-2xl border border-blue-100">
                         <div className="flex items-center gap-3">
                            <Zap size={16} className="text-blue-600" />
                            <div>
                               <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest leading-none mb-1">Show on Promotions Page</p>
                               <p className="text-[8px] text-blue-700 font-bold uppercase tracking-widest leading-none">Display this coupon on the website promotions.</p>
                            </div>
                         </div>
                         <button className="w-10 h-5 bg-blue-600 rounded-full p-1 transition-all"><div className="w-3 h-3 bg-white rounded-full translate-x-5 shadow-sm" /></button>
                      </div>
                   </div>
                </div>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-96 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Coupon Preview</h3>
                
                <div className="relative p-8 rounded-3xl border-2 border-dashed border-blue-100 bg-blue-50/10 overflow-hidden group">
                   {/* Scalloped corners effect */}
                   <div className="absolute top-1/2 -left-3 -translate-y-1/2 w-6 h-6 bg-white rounded-full border border-gray-50" />
                   <div className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 bg-white rounded-full border border-gray-50" />
                   
                   <div className="flex justify-between items-start mb-6 relative z-10">
                      <h4 className="text-2xl font-black text-gray-900 tracking-tighter">{couponCode}</h4>
                      <div className="px-3 py-1 bg-blue-600 text-white text-[10px] font-black rounded-lg shadow-lg shadow-blue-100">
                         {discountValue}{discountType === 'Percentage' ? '%' : '₹'} OFF
                      </div>
                   </div>
                   <div className="relative z-10">
                      <p className="text-sm font-black text-blue-900 uppercase tracking-tighter mb-2">{couponName}</p>
                      <p className="text-[10px] text-gray-400 font-medium leading-relaxed mb-8 uppercase tracking-widest">{description}</p>
                      <div className="pt-6 border-t border-gray-100 border-dashed flex justify-between items-center">
                         <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest">Valid from Jun 01, 2024 to Jun 30, 2024</span>
                      </div>
                   </div>
                </div>

                <div className="space-y-4 mt-8 pt-8 border-t border-gray-50">
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 uppercase tracking-widest">Summary</h4>
                   <SummaryRow label="Discount Type" value={discountType} />
                   <SummaryRow label="Discount Value" value={`${discountValue}${discountType === 'Percentage' ? '%' : '₹'}`} />
                   <SummaryRow label="Max Discount" value="₹750" />
                   <SummaryRow label="Minimum Order Value" value="₹299" />
                   <SummaryRow label="Applicable On" value="All Courses" />
                   <SummaryRow label="Total Usage Limit" value="1,000" />
                   <SummaryRow label="Usage Limit (Per User)" value="1" />
                   <SummaryRow label="Valid From" value="Jun 01, 2024 12:00 AM" />
                   <SummaryRow label="Valid Till" value="Jun 30, 2024 11:59 PM" />
                   <SummaryRow label="User Eligibility" value="All Users" />
                </div>
             </div>

             <div className="bg-blue-50/50 p-8 rounded-3xl border border-blue-100 relative group overflow-hidden">
                <div className="relative z-10">
                   <div className="p-3 bg-blue-100 text-blue-600 rounded-xl w-fit mb-6">
                      <Info size={20} />
                   </div>
                   <h3 className="text-lg font-black text-blue-900 uppercase tracking-tighter mb-2">Note</h3>
                   <p className="text-[11px] text-blue-700 font-medium leading-relaxed uppercase tracking-widest">
                      Once created, the coupon code cannot be changed. Make sure all details are correct before saving.
                   </p>
                </div>
                <div className="absolute -bottom-6 -right-6 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform">
                   <FileText size={128} className="text-blue-900" />
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Label({ children, required }: any) {
  return (
    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
      {children} {required && <span className="text-red-500">*</span>}
    </label>
  );
}

function SummaryRow({ label, value }: any) {
   return (
      <div className="flex justify-between items-start py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter text-right leading-tight max-w-[180px]">{value}</span>
      </div>
   );
}

function FileText({ size, className }: any) {
   return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
         <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
         <polyline points="14 2 14 8 20 8"></polyline>
         <line x1="16" y1="13" x2="8" y2="13"></line>
         <line x1="16" y1="17" x2="8" y2="17"></line>
         <line x1="10" y1="9" x2="8" y2="9"></line>
      </svg>
   );
}
