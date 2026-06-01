'use client';

import React, { useState } from 'react';
import {
   ShieldCheck, Wallet, Plus, CreditCard,
   ChevronDown, Download, Info, ArrowRight,
   ChevronRight, HelpCircle, FileText, PhoneCall,
   Check, X, MoreVertical, Award, Sparkles, AlertCircle
} from 'lucide-react';
import { usePayments } from '@/features/payments/usePayments';
import { useTransactions } from '@/features/payments/useTransactions';
import { usePlans } from '@/features/payments/usePlans';
import { useSubscriptions } from '@/features/payments/useSubscriptions';
import { logger } from '@/lib/logger';

const defaultFeatures = [
   { text: 'Access to Premium Materials', included: true },
   { text: 'Full Length Tests', included: true },
   { text: 'Topic Tests', included: true },
   { text: 'Advanced Analytics', included: true },
   { text: 'Priority Support', included: true },
];

const fallbackPlans = [
   {
      id: 'fallback-1',
      name: 'Premium',
      price: '₹999',
      period: '/month',
      code: 'premium-monthly',
      features: defaultFeatures,
      icon: <Award size={24} className="text-blue-600" />,
      border: 'border-blue-600',
      popular: true
   }
];



export function PaymentsScreen() {
   const [activeTab, setActiveTab] = useState(0);
   const [openMenuId, setOpenMenuId] = useState<number | null>(null);
   const { checkout, isProcessing, error } = usePayments();
   const { data: transactionsData, isLoading: isLoadingTx } = useTransactions();
   const { data: plansData, isLoading: isLoadingPlans } = usePlans();
   const { data: subsData, cancelSubscription, isCancelling } = useSubscriptions();
   
   const activeSubscription = subsData?.subscriptions?.find((s: any) => s.status === 'active');
   const transactionsList = transactionsData?.transactions || [];

   const renderPlans = () => {
      if (!plansData?.plans || plansData.plans.length === 0) return fallbackPlans;
      return plansData.plans.map((p, i) => {
         const meta = p.metadata_json as any || {};
         return {
            id: p.id,
            name: p.title_en,
            code: p.code,
            price: `₹${(p.amount_paise / 100).toFixed(0)}`,
            period: `/${p.duration_days} days`,
            features: meta.features || defaultFeatures,
            icon: i === 1 ? <Award size={24} className="text-blue-600" /> : i === 2 ? <Sparkles size={24} className="text-blue-600" /> : <ShieldCheck size={24} className="text-blue-600" />,
            border: i === 1 ? 'border-blue-600' : 'border-gray-100',
            popular: i === 1
         };
      });
   };

   const displayPlans = renderPlans();

   const handlePlanSelect = (amount: number, planName: string) => {
      checkout({
         itemType: 'plan',
         itemId: planName.toLowerCase(), // In reality this would be an actual plan ID
         amountPaise: amount * 100
      }, () => {
         logger.info("Subscription successful");
      });
   };

   const handleWalletTopup = () => {
      const amtStr = prompt("Enter amount to add to wallet (in ₹):");
      if (!amtStr) return;
      const amt = parseInt(amtStr, 10);
      if (isNaN(amt) || amt <= 0) return logger.warn("Invalid amount");

      checkout({
         itemType: 'wallet_topup',
         amountPaise: amt * 100
      }, () => {
         logger.info("Wallet recharge successful");
      });
   };

   return (
      <div className="flex flex-col lg:flex-row gap-6">

         {/* Main Content */}
         <div className="flex-1 space-y-6">

            {/* Top Header */}
            <div className="flex justify-between items-center mb-2">
               <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">Choose Your Plan</h2>
                  <p className="text-[#64748B] text-sm font-medium">Select a plan that suits your preparation needs</p>
               </div>
               <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm">
                  <ShieldCheck size={20} className="text-emerald-500" />
                  <div className="text-left">
                     <p className="text-[10px] font-bold text-emerald-600 uppercase">100% Secure Payments</p>
                     <p className="text-[10px] text-gray-400 font-bold uppercase">Powered by <span className="text-blue-600">Razorpay</span></p>
                  </div>
               </div>
            </div>

            {/* Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
               {isLoadingPlans ? (
                  <div className="col-span-3 py-12 text-center text-gray-400 font-bold">Loading plans...</div>
               ) : displayPlans.map((plan, i) => (
                  <div key={plan.id || i} className={`bg-white rounded-3xl p-8 border-2 transition-all flex flex-col relative ${plan.border === 'border-blue-600' ? 'border-blue-600 shadow-xl shadow-blue-500/10 scale-105 z-10' : 'border-gray-50 shadow-sm hover:border-gray-100'}`}>
                     {plan.popular && (
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-blue-500/20">
                           Most Popular
                        </div>
                     )}
                     <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-50 mb-6">
                        {plan.icon}
                     </div>
                     <h3 className="text-lg font-bold text-[#0F172A] mb-2">{plan.name}</h3>
                     <div className="flex items-baseline gap-1 mb-1">
                        <span className="text-3xl font-black text-[#0F172A]">{plan.price}</span>
                        <span className="text-gray-400 text-sm font-bold uppercase">{plan.period}</span>
                     </div>
                     <p className="text-gray-400 text-[10px] font-bold uppercase mb-8">Billed per cycle</p>

                     <button 
                       onClick={() => handlePlanSelect(parseInt(plan.price.replace('₹', '').replace(',', ''), 10), plan.code)}
                       disabled={isProcessing}
                       className={`w-full py-4 rounded-2xl font-bold mb-8 transition-all ${plan.popular ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700' : 'bg-gray-50 text-blue-600 hover:bg-blue-100'} disabled:opacity-50`}
                     >
                        {isProcessing ? 'Processing...' : plan.popular ? 'Get Premium' : 'Select Plan'}
                     </button>

                     <div className="space-y-4 flex-1">
                        {plan.features.map((feature: any, j: number) => (
                           <div key={j} className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${feature.included ? 'bg-emerald-50 text-emerald-500' : 'bg-gray-50 text-gray-300'}`}>
                                 {feature.included ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}
                              </div>
                              <span className={`text-[13px] font-medium ${feature.included ? 'text-gray-600' : 'text-gray-400'}`}>{feature.text}</span>
                           </div>
                        ))}
                     </div>
                  </div>
               ))}
            </div>

            <div className="flex justify-center items-center gap-2 text-emerald-600 text-xs font-bold py-4">
               <ShieldCheck size={16} />
               Cancel anytime. No hidden charges. 100% refund on unused duration.
            </div>

            {/* Payment History */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
               <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-bold text-[#0F172A] text-lg">Payment History</h3>
                  <div className="relative">
                     <select className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-xs font-bold text-gray-500 appearance-none outline-none pr-10">
                        <option>All Time</option>
                     </select>
                     <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
               </div>

               <div className="p-1 px-6 bg-gray-50/50">
                   <div className="flex gap-8 border-b border-gray-100">
                      {['All Transactions', 'Subscriptions', 'Purchases', 'Wallet'].map((tab, i) => (
                         <button 
                           key={tab} 
                           onClick={() => setActiveTab(i)}
                           className={`py-4 text-xs font-bold relative ${activeTab === i ? 'text-blue-600' : 'text-gray-400'}`}
                         >
                            {tab}
                            {activeTab === i && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"></div>}
                         </button>
                      ))}
                   </div>
               </div>

               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                     <thead className="bg-gray-50/50 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                        <tr>
                           <th className="px-6 py-4">Date</th>
                           <th className="px-6 py-4">Description</th>
                           <th className="px-6 py-4">Plan / Item</th>
                           <th className="px-6 py-4">Amount</th>
                           <th className="px-6 py-4">Payment Method</th>
                           <th className="px-6 py-4">Status</th>
                           <th className="px-6 py-4">Invoice</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                        {transactionsList.length === 0 && !isLoadingTx ? (
                           <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400 font-bold">No transactions found</td></tr>
                        ) : transactionsList.map((tx: any, i: number) => {
                           const date = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(tx.created_at));
                           const amount = `₹${(tx.amount_paise / 100).toFixed(2)}`;
                           const method = tx.payment_method || 'Online';
                           const statusColor = tx.status === 'paid' ? 'text-emerald-600 bg-emerald-50' : tx.status === 'refunded' ? 'text-orange-600 bg-orange-50' : 'text-gray-600 bg-gray-50';
                           const desc = tx.item_type === 'plan' ? 'Subscription' : tx.item_type === 'wallet_topup' ? 'Wallet Top-up' : 'Purchase';

                           return (
                              <tr key={tx.id || i} className="group hover:bg-gray-50/50 transition-colors">
                                 <td className="px-6 py-4 text-xs font-bold text-gray-400">{date}</td>
                                 <td className="px-6 py-4 text-xs font-bold text-[#0F172A]">{desc}</td>
                                 <td className="px-6 py-4 text-xs font-bold text-gray-500">{tx.item_id || 'N/A'}</td>
                                 <td className="px-6 py-4 text-xs font-black text-[#0F172A]">{amount}</td>
                                 <td className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">{method}</td>
                                 <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase ${statusColor}`}>{tx.status}</span>
                                 </td>
                                 <td className="px-6 py-4">
                                    <a 
                                      href={`/api/wallet/invoice?transactionId=${tx.id}`} 
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:text-blue-700 transition-colors inline-block"
                                      title="Download Invoice"
                                    >
                                      <Download size={18} />
                                    </a>
                                 </td>
                              </tr>
                           );
                        })}
                     </tbody>
                  </table>
               </div>
               <button className="w-full py-4 text-blue-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all border-t border-gray-50">
                  View More Transactions <ChevronDown size={14} />
               </button>
            </div>
         </div>

         {/* Sidebar Content */}
         <div className="w-full lg:w-[400px] space-y-6">

            {/* Active Subscription */}
            {activeSubscription && (
               <div className="bg-white rounded-3xl p-6 border-2 border-blue-600 shadow-xl shadow-blue-500/10">
                  <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-3 text-blue-600">
                        <Award size={20} />
                        <h3 className="font-bold text-sm uppercase tracking-widest">Active Plan</h3>
                     </div>
                     <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase rounded-full">Active</span>
                  </div>
                  <h4 className="text-xl font-bold text-[#0F172A]">{activeSubscription.plan?.title_en || 'Premium Plan'}</h4>
                  <p className="text-xs text-gray-500 font-medium mt-1">Renews on {new Date(activeSubscription.expiresAt).toLocaleDateString()}</p>
                  
                  <div className="mt-6 flex gap-3">
                     <button className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-blue-700 transition-all">
                        Upgrade
                     </button>
                     {activeSubscription.autoRenew && (
                       <button 
                         onClick={() => {
                           if (confirm('Are you sure you want to cancel your subscription? You will retain access until the end of your billing cycle.')) {
                              cancelSubscription(activeSubscription.id);
                           }
                         }}
                         disabled={isCancelling}
                         className="px-4 py-2.5 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100 transition-all disabled:opacity-50"
                       >
                          {isCancelling ? 'Cancelling...' : 'Cancel'}
                       </button>
                     )}
                  </div>
               </div>
            )}

            {/* Wallet Balance */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
               <div className="flex items-center gap-3 text-blue-600 mb-6">
                  <Wallet size={20} />
                  <h3 className="font-bold text-sm uppercase tracking-widest">Wallet Balance</h3>
               </div>
               <div className="flex justify-between items-end mb-4">
                  <div>
                     <h4 className="text-2xl font-bold text-[#0F172A]">₹250.00</h4>
                     <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Use wallet balance for faster checkout</p>
                  </div>
                  <button 
                    onClick={handleWalletTopup}
                    disabled={isProcessing}
                    className="bg-blue-50 text-blue-600 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-blue-100 transition-all disabled:opacity-50"
                  >
                     <Plus size={14} /> Add Money
                  </button>
               </div>

               <div className="bg-emerald-50 rounded-2xl p-4 flex items-center gap-3 border border-emerald-100/50">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                     <span className="text-xs font-bold">%</span>
                  </div>
                  <div>
                     <p className="text-[10px] font-bold text-emerald-600 uppercase">You save ₹50 on this purchase</p>
                     <p className="text-[9px] text-emerald-500 font-medium">Pay using wallet balance</p>
                  </div>
               </div>
            </div>

            {/* Saved Payment Methods */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-[#0F172A] text-[17px]">Saved Payment Methods</h3>
                  <button className="text-blue-600 text-xs font-bold hover:underline">Manage</button>
               </div>

               <div className="space-y-4 mb-6">
                  {[
                     { name: 'Visa ending in 4242', sub: 'Expires 04/27', icon: <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="w-8" alt="Visa" />, primary: true },
                     { name: 'Mastercard ending in 8888', sub: 'Expires 11/26', icon: <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="w-8" alt="MC" /> },
                     { name: 'sathishkumar@upi', sub: 'UPI ID', icon: <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo.png" className="w-8" alt="UPI" />, upi: true },
                  ].map((m, i) => (
                     <div key={i} className="flex items-center gap-4 p-4 rounded-2xl border border-gray-50 hover:border-gray-100 transition-all cursor-pointer group">
                        <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
                           {m.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                           <div className="flex items-center gap-2">
                              <h4 className="text-[11px] font-bold text-[#0F172A] truncate">{m.name}</h4>
                              {m.primary && <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-600 text-[8px] font-bold uppercase">Primary</span>}
                              {m.upi && <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 text-[8px] font-bold uppercase">UPI ID</span>}
                           </div>
                           <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{m.sub}</p>
                        </div>
                         <div className="relative">
                            <button onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === i ? null : i); }} className="text-gray-300 hover:text-gray-600 focus:outline-none">
                               <MoreVertical size={16} />
                            </button>
                                  {openMenuId === i && (
                               <div className="absolute right-0 top-6 mt-1 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                                  <button onClick={() => { logger.info('Set as primary'); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Set as Primary</button>
                                  <button onClick={() => { logger.info('Removed'); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50">Remove</button>
                               </div>
                            )}
                         </div>
                     </div>
                  ))}
               </div>

               <button className="w-full py-4 bg-white border border-blue-100 border-dashed text-blue-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-all">
                  <Plus size={18} /> Add New Payment Method
               </button>
            </div>

            {/* Need Help Card */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
               <h3 className="font-bold text-[#0F172A] text-[17px] mb-6">Need Help?</h3>
               <div className="space-y-6">
                  <button className="w-full flex items-center justify-between group">
                     <div className="flex items-center gap-4 text-left">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-all">
                           <HelpCircle size={20} />
                        </div>
                        <div>
                           <h4 className="text-[13px] font-bold text-[#0F172A]">Payment failed?</h4>
                           <p className="text-[11px] text-gray-400 font-medium">Retry your payment or check status</p>
                        </div>
                     </div>
                     <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-600" />
                  </button>

                  <button className="w-full flex items-center justify-between group">
                     <div className="flex items-center gap-4 text-left">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 group-hover:bg-purple-600 group-hover:text-white transition-all">
                           <FileText size={20} />
                        </div>
                        <div>
                           <h4 className="text-[13px] font-bold text-[#0F172A]">Billing & Invoices</h4>
                           <p className="text-[11px] text-gray-400 font-medium">Download invoices and receipts</p>
                        </div>
                     </div>
                     <ChevronRight size={16} className="text-gray-300 group-hover:text-purple-600" />
                  </button>

                  <button className="w-full flex items-center justify-between group">
                     <div className="flex items-center gap-4 text-left">
                        <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 group-hover:bg-orange-600 group-hover:text-white transition-all">
                           <PhoneCall size={20} />
                        </div>
                        <div>
                           <h4 className="text-[13px] font-bold text-[#0F172A]">Contact Support</h4>
                           <p className="text-[11px] text-gray-400 font-medium">Get help from our support team</p>
                        </div>
                     </div>
                     <ChevronRight size={16} className="text-gray-300 group-hover:text-orange-600" />
                  </button>
               </div>

               <button className="w-full mt-8 py-3.5 bg-gray-50 text-[#0F172A] rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-100 transition-all border border-gray-100">
                  <HelpCircle size={18} className="text-blue-600" /> View FAQ
               </button>
            </div>

         </div>
      </div>
   );
}
