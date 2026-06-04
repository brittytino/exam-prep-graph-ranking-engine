"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Printer, MoreVertical, ChevronRight, User, 
  CreditCard, Smartphone, Globe, Mail, 
  Phone, Calendar, Clock, CheckCircle2, 
  ShieldCheck, Download, Send, Headphones,
  ExternalLink, FileText, ArrowRight,
  Monitor, Info, Zap
} from 'lucide-react';

export function AdminPaymentDetails() {
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Payment Details" breadcrumbs={['Dashboard', 'Finance', 'Payments', 'TXN10023']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Payment Details</h2>
            <p className="text-gray-500 font-medium">View comprehensive details of this transaction.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Printer className="w-4 h-4 text-gray-400" />
                Print Receipt
             </button>
             <button className="p-2.5 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-gray-900 transition-all shadow-sm">
                <MoreVertical size={20} />
             </button>
          </div>
        </div>

        {/* Transaction Header Card */}
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm mb-8 relative overflow-hidden">
           <div className="flex justify-between items-start relative z-10">
              <div className="space-y-6">
                 <div>
                    <div className="flex items-center gap-3 mb-2">
                       <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">TXN10023</h3>
                       <span className="px-2.5 py-1 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-green-100">Completed</span>
                    </div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none">May 20, 2024 at 09:15 AM via UPI</p>
                 </div>
              </div>
              <div className="text-right space-y-2">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount Paid</p>
                 <p className="text-3xl font-black text-gray-900 leading-none">₹1,499.00</p>
                 <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Rupees One Thousand Four Hundred Ninety Nine Only</p>
              </div>
           </div>
           <div className="absolute right-32 top-1/2 -translate-y-1/2 opacity-20 scale-150">
              <img src="https://img.icons8.com/clouds/200/wallet.png" alt="" className="w-32 h-32" />
              <div className="absolute top-8 right-8 bg-green-500 rounded-full p-1 border-4 border-white">
                 <CheckCircle2 size={16} className="text-white" />
              </div>
           </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* Tabs */}
             <div className="flex gap-8 border-b border-gray-100 px-2 overflow-x-auto custom-scrollbar whitespace-nowrap">
                {['Overview', 'Items', 'Invoices', 'History', 'Notes'].map(tab => (
                   <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === tab ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                   >
                      {tab}
                      {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-full" />}
                   </button>
                ))}
             </div>

             <div className="grid grid-cols-2 gap-8">
                {/* Payer Information */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative group">
                   <div className="flex justify-between items-center mb-8">
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Payer Information</h3>
                      <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                         <FileText size={16} />
                      </button>
                   </div>
                   <div className="flex items-center gap-6 mb-8">
                      <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Priya" className="w-20 h-20 rounded-2xl bg-gray-100 shadow-sm" alt="" />
                      <div>
                         <h4 className="text-xl font-black text-gray-900 uppercase tracking-tighter mb-1">Priya Patel</h4>
                         <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">priya.patel@example.com</p>
                         <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">+91 98765 43210</p>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-y-4">
                      <DetailRow label="User ID" value="USR10234" />
                      <DetailRow label="Role" value="Student" />
                      <DetailRow label="Batch" value="Data Science 2024" />
                      <DetailRow label="Joined On" value="Apr 14, 2024" />
                   </div>
                </div>

                {/* Payment Information */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Payment Information</h3>
                   <div className="space-y-4">
                      <DetailRow label="Payment Method" value="UPI" />
                      <DetailRow label="UPI ID" value="priya.patel@okicici" />
                      <DetailRow label="Transaction Reference" value="UPI123456789012" />
                      <DetailRow label="Gateway" value="Razorpay" />
                      <div className="flex justify-between items-center py-1">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Payment Status</span>
                         <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-green-100">Completed</span>
                      </div>
                      <DetailRow label="Paid On" value="May 20, 2024 at 09:15 AM" />
                      <DetailRow label="IP Address" value="122.160.45.89" />
                      <div className="flex justify-between items-center py-1">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Device</span>
                         <div className="flex items-center gap-2">
                            <Monitor size={12} className="text-gray-400" />
                            <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">Chrome on Windows</span>
                         </div>
                      </div>
                   </div>
                </div>
             </div>

             {/* Timeline */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-10">Timeline</h3>
                <div className="space-y-12 relative ml-4">
                   <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-50" />
                   <TimelineItem title="Payment Initiated" time="May 20, 2024 at 09:15:02 AM" desc="Payment request created by user" active />
                   <TimelineItem title="Payment Processing" time="May 20, 2024 at 09:15:05 AM" desc="Transaction is being processed securely" active />
                   <TimelineItem title="Payment Successful" time="May 20, 2024 at 09:15:07 AM" desc="Payment completed successfully" active />
                   <TimelineItem title="Confirmation Sent" time="May 20, 2024 at 09:15:10 AM" desc="Receipt sent to priya.patel@example.com" active />
                </div>
             </div>

             {/* Bottom Invoice Bar */}
             <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-white rounded-2xl shadow-sm text-blue-600 group-hover:scale-110 transition-transform">
                      <ShieldCheck size={24} />
                   </div>
                   <div>
                      <h4 className="text-[11px] font-black text-gray-900 uppercase tracking-widest leading-none mb-1">Secure Transaction</h4>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none">This transaction is encrypted and secured. Refunds and chargebacks are managed as per our policy.</p>
                   </div>
                </div>
                <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-blue-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                   <Download className="w-4 h-4" />
                   Download Invoice
                </button>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-96 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Order Summary</h3>
                <div className="bg-gray-50 rounded-2xl p-6 grid grid-cols-2 gap-4 mb-8">
                   <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Order ID</p>
                      <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">ORD78945</p>
                   </div>
                   <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Order Date</p>
                      <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">May 20, 2024</p>
                   </div>
                </div>

                <div className="space-y-4 mb-8">
                   <SummaryRow label="Qubra Pro - Monthly Subscription" value="₹1,399.00" />
                   <SummaryRow label="GST (18%)" value="₹100.00" />
                   <SummaryRow label="Discount (WELCOME20)" value="-₹0.00" color="text-green-600" />
                </div>

                <div className="h-px bg-gray-50 mb-6 border-dashed border-t border-gray-200" />

                <div className="flex justify-between items-center mb-8">
                   <span className="text-sm font-black text-gray-900 uppercase tracking-tighter">Total</span>
                   <span className="text-2xl font-black text-gray-900 tracking-tighter">₹1,499.00</span>
                </div>

                <div className="bg-green-50 p-3 rounded-xl border border-green-100 text-center">
                   <p className="text-[9px] font-black text-green-600 uppercase tracking-widest">You saved ₹0.00 on this order</p>
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-4">Receipt</h3>
                <p className="text-[10px] text-gray-400 font-bold leading-relaxed mb-8 uppercase tracking-widest">
                   Receipt has been sent to <br/>
                   <span className="text-gray-900 lowercase">priya.patel@example.com</span>
                </p>
                <button className="w-full py-3 bg-white border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 shadow-sm">
                   <Send size={14} /> Resend Receipt
                </button>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                <div className="relative z-10">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl w-fit mb-6">
                      <Headphones size={20} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-2">Need Help?</h3>
                   <p className="text-[11px] text-gray-400 font-medium leading-relaxed mb-8 uppercase tracking-widest">Facing issues with this payment? Our support team is here to help you.</p>
                   <button className="w-full py-3 bg-white border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 shadow-sm">
                      Contact Support <ArrowRight size={14} />
                   </button>
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function DetailRow({ label, value }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter text-right leading-tight max-w-[150px]">{value}</span>
      </div>
   );
}

function SummaryRow({ label, value, color = 'text-gray-500' }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <span className={`text-[11px] font-black uppercase tracking-tighter text-right ${color}`}>{value}</span>
      </div>
   );
}

function TimelineItem({ title, time, desc, active }: any) {
   return (
      <div className="flex items-start gap-6 group relative">
         <div className={`w-4 h-4 rounded-full z-10 transition-all shadow-sm flex items-center justify-center ${
            active ? 'bg-green-500 border-4 border-green-100' : 'bg-gray-200'
         }`}>
            {active && <CheckCircle2 size={8} className="text-white" />}
         </div>
         <div className="flex-1 grid grid-cols-2 gap-8">
            <div className="pt-0.5">
               <p className={`text-[11px] font-black uppercase tracking-widest leading-none mb-1 ${active ? 'text-gray-900' : 'text-gray-400'}`}>{title}</p>
               <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none">{time}</p>
            </div>
            <div className="pt-0.5">
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed text-right">{desc}</p>
            </div>
         </div>
      </div>
   );
}
