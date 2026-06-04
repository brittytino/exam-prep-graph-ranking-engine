"use client";

import React from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Download, Share2, MoreVertical, CheckCircle2, 
  FileText, Printer, ArrowRight, Headphones,
  ExternalLink, Mail, Phone, Calendar, Clock,
  CreditCard, Info, MapPin, Globe
} from 'lucide-react';

export function AdminPaymentInvoice() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Invoice" breadcrumbs={['Dashboard', 'Finance', 'Payments', 'TXN10023', 'Invoice']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Invoice</h2>
            <p className="text-gray-500 font-medium">View and download invoice for this transaction.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Download className="w-4 h-4 text-gray-400" />
                Download
             </button>
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Share2 className="w-4 h-4 text-gray-400" />
                Share Invoice
             </button>
             <button className="p-2.5 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-gray-900 transition-all shadow-sm">
                <MoreVertical size={20} />
             </button>
          </div>
        </div>

        <div className="flex gap-8 items-start">
          {/* Invoice Document */}
          <div className="flex-1 bg-white rounded-3xl border border-gray-100 shadow-sm p-12 relative overflow-hidden">
             {/* Invoice Header */}
             <div className="flex justify-between items-start mb-12">
                <div className="space-y-6">
                   <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                         <Globe className="text-white" size={24} />
                      </div>
                      <span className="text-2xl font-black text-gray-900 tracking-tighter">Qubra</span>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest">Qubra EdTech Pvt. Ltd.</p>
                      <p className="text-[10px] text-gray-400 font-bold leading-relaxed uppercase tracking-widest">123, Knowledge Park, Sector 62,<br/>Noida, Uttar Pradesh – 201309, India</p>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-2">GSTIN: 09AABCDE1234F1Z5</p>
                   </div>
                </div>
                <div className="text-right">
                   <span className="px-2.5 py-1 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-green-100 mb-4 inline-block">PAID</span>
                   <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter mb-2">TAX INVOICE</h1>
                   <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Thank you for your business!</p>
                   
                   <div className="mt-8 space-y-2">
                      <div className="flex justify-end gap-6">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Invoice #</span>
                         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">INV-2024-0495</span>
                      </div>
                      <div className="flex justify-end gap-6">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Invoice Date</span>
                         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">May 20, 2024</span>
                      </div>
                      <div className="flex justify-end gap-6">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Due Date</span>
                         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">May 20, 2024</span>
                      </div>
                   </div>
                </div>
             </div>

             <div className="h-px bg-gray-50 mb-12" />

             {/* Bill To */}
             <div className="grid grid-cols-2 gap-12 mb-16">
                <div>
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Bill To</p>
                   <p className="text-sm font-black text-gray-900 uppercase tracking-tighter mb-1">Priya Patel</p>
                   <p className="text-[10px] text-blue-600 font-bold lowercase mb-1">priya.patel@example.com</p>
                   <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">+91 98765 43210</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">User ID</p>
                      <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">USR10234</p>
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Role</p>
                      <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">Student</p>
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Batch</p>
                      <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">Data Science 2024</p>
                   </div>
                </div>
             </div>

             {/* Items Table */}
             <div className="overflow-hidden rounded-2xl border border-gray-50 mb-12">
                <table className="w-full text-left">
                   <thead className="bg-gray-50/50 border-b border-gray-50">
                      <tr>
                         <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest w-12">#</th>
                         <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Item Description</th>
                         <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest text-center">HSN/SAC</th>
                         <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest text-center">Quantity</th>
                         <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest text-right">Unit Price</th>
                         <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest text-right">Amount (₹)</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                      <tr className="hover:bg-gray-50/30 transition-colors">
                         <td className="px-6 py-5 text-[11px] font-black text-gray-900 uppercase tracking-tighter">1</td>
                         <td className="px-6 py-5">
                            <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter mb-0.5">Qubra Pro - Monthly Subscription</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">May 20, 2024 – Jun 20, 2024</p>
                         </td>
                         <td className="px-6 py-5 text-center text-[10px] font-bold text-gray-500">998431</td>
                         <td className="px-6 py-5 text-center text-[11px] font-black text-gray-900">1</td>
                         <td className="px-6 py-5 text-right text-[11px] font-black text-gray-900 tracking-tighter">₹1,399.00</td>
                         <td className="px-6 py-5 text-right text-[11px] font-black text-gray-900 tracking-tighter">₹1,399.00</td>
                      </tr>
                      <tr className="hover:bg-gray-50/30 transition-colors">
                         <td className="px-6 py-5 text-[11px] font-black text-gray-900 uppercase tracking-tighter">2</td>
                         <td className="px-6 py-5">
                            <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter mb-0.5">GST (18%)</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">On Subscription</p>
                         </td>
                         <td className="px-6 py-5 text-center text-[10px] font-bold text-gray-500">998431</td>
                         <td className="px-6 py-5 text-center text-[11px] font-black text-gray-900">1</td>
                         <td className="px-6 py-5 text-right text-[11px] font-black text-gray-900 tracking-tighter">₹100.00</td>
                         <td className="px-6 py-5 text-right text-[11px] font-black text-gray-900 tracking-tighter">₹100.00</td>
                      </tr>
                      <tr className="hover:bg-gray-50/30 transition-colors">
                         <td className="px-6 py-5 text-[11px] font-black text-gray-900 uppercase tracking-tighter">3</td>
                         <td className="px-6 py-5">
                            <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter mb-0.5">Discount (WELCOME20)</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Promo Code Discount</p>
                         </td>
                         <td className="px-6 py-5 text-center text-gray-300">—</td>
                         <td className="px-6 py-5 text-center text-[11px] font-black text-gray-900">1</td>
                         <td className="px-6 py-5 text-right text-[11px] font-black text-green-600 tracking-tighter">-₹200.00</td>
                         <td className="px-6 py-5 text-right text-[11px] font-black text-green-600 tracking-tighter">-₹200.00</td>
                      </tr>
                   </tbody>
                </table>
             </div>

             {/* Totals */}
             <div className="flex justify-between items-start mb-20">
                <div className="max-w-[300px]">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Notes</p>
                   <p className="text-[10px] text-gray-400 font-bold leading-relaxed uppercase tracking-widest mb-4">This is a computer generated invoice and does not require a signature.</p>
                   <p className="text-[10px] text-gray-400 font-bold leading-relaxed uppercase tracking-widest">For any queries, contact us at<br/><span className="text-gray-900 lowercase font-black">support@qubra.com</span></p>
                </div>
                <div className="w-80 space-y-3">
                   <SummaryRow label="Subtotal" value="₹1,399.00" />
                   <SummaryRow label="GST (18%)" value="₹100.00" />
                   <SummaryRow label="Discount" value="-₹200.00" />
                   <div className="h-px bg-gray-50 my-2" />
                   <div className="flex justify-between items-center py-2">
                      <span className="text-sm font-black text-gray-900 uppercase tracking-tighter">Total</span>
                      <span className="text-xl font-black text-gray-900 tracking-tighter">₹1,299.00</span>
                   </div>
                   <div className="flex justify-between items-center py-3 px-4 bg-green-50 rounded-xl border border-green-100">
                      <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">Amount Paid</span>
                      <span className="text-sm font-black text-green-700 tracking-tighter">₹1,299.00</span>
                   </div>
                   <div className="flex justify-between items-center py-2 px-4">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount Due</span>
                      <span className="text-sm font-black text-gray-900 tracking-tighter">₹0.00</span>
                   </div>
                </div>
             </div>

             <div className="text-center">
                <p className="text-[11px] font-black text-gray-300 uppercase tracking-widest">Thank you for choosing Qubra!</p>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-96 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Payment Status</h3>
                <div className="flex items-center gap-4 p-4 bg-green-50 rounded-2xl border border-green-100 mb-8">
                   <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-green-200">
                      <CheckCircle2 size={24} />
                   </div>
                   <div>
                      <p className="text-[11px] font-black text-green-700 uppercase tracking-widest leading-none mb-1">Completed</p>
                      <p className="text-[9px] text-green-600 font-bold uppercase tracking-widest leading-none">This invoice has been paid successfully.</p>
                   </div>
                </div>

                <div className="space-y-4">
                   <StatusDetailRow label="Payment Method" value="Razorpay" icon={<CreditCard size={12} className="text-gray-400" />} />
                   <StatusDetailRow label="Paid On" value="May 20, 2024 at 09:15 AM" />
                   <StatusDetailRow label="Transaction ID" value="TXN10023" />
                   <StatusDetailRow label="Payment ID" value="pay_Nf8X2g1a3bZq" />
                   <StatusDetailRow label="Amount Paid" value="₹1,299.00" color="text-green-600" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Quick Actions</h3>
                <div className="space-y-3">
                   <QuickActionButton icon={<Download size={14} />} label="Download PDF" />
                   <QuickActionButton icon={<FileText size={14} />} label="Download Receipt" />
                   <QuickActionButton icon={<Share2 size={14} />} label="Share Invoice" />
                   <QuickActionButton icon={<Printer size={14} />} label="Print Invoice" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                <div className="relative z-10">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl w-fit mb-6">
                      <Headphones size={20} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-2">Need Help?</h3>
                   <p className="text-[11px] text-gray-400 font-medium leading-relaxed mb-8 uppercase tracking-widest">If you have any questions about this invoice, our support team is here to help.</p>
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

function SummaryRow({ label, value }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">{value}</span>
      </div>
   );
}

function StatusDetailRow({ label, value, icon, color = 'text-gray-900' }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <div className="flex items-center gap-2">
            {icon}
            <span className={`text-[11px] font-black uppercase tracking-tighter ${color}`}>{value}</span>
         </div>
      </div>
   );
}

function QuickActionButton({ icon, label }: any) {
   return (
      <button className="w-full flex items-center justify-between p-4 bg-white border border-gray-50 rounded-2xl hover:border-blue-100 hover:shadow-sm transition-all group text-left">
         <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-50 rounded-lg group-hover:scale-110 transition-transform text-blue-600">
               {icon}
            </div>
            <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none">{label}</p>
         </div>
         <ArrowRight size={14} className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
      </button>
   );
}
