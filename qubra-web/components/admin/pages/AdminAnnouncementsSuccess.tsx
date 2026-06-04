"use client";

import React from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  CheckCircle2, Plus, Eye, ArrowRight, Calendar, 
  Users, Send, BarChart2, History, Copy, 
  ThumbsUp, ThumbsDown, Mail, Bell, Smartphone,
  Info, Headphones
} from 'lucide-react';

export function AdminAnnouncementsSuccess() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Announcement Published" breadcrumbs={['Dashboard', 'Engagement', 'Announcements', 'Published']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div className="flex items-center gap-4">
             <div className="p-2 bg-green-50 text-green-600 rounded-xl">
                <CheckCircle2 size={32} />
             </div>
             <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-1">Announcement Published</h2>
                <p className="text-gray-500 font-medium">Your announcement has been published successfully and is now live.</p>
             </div>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Eye className="w-4 h-4 text-gray-400" />
                View Announcement
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Plus className="w-4 h-4" />
                Create Another Announcement
             </button>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* Success Hero */}
             <div className="bg-white p-12 rounded-3xl border border-gray-100 shadow-sm text-center">
                <div className="w-24 h-24 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                   <Send size={40} />
                </div>
                <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter mb-2">Announcement Published Successfully!</h3>
                <p className="text-sm text-gray-400 font-medium mb-12">Your announcement is now live and visible to the selected audience.</p>

                <div className="grid grid-cols-4 gap-6 text-left">
                   <SummaryCard icon={<Calendar className="text-blue-600" />} label="Published On" value="May 20, 2024" sub="09:00 AM (IST)" />
                   <SummaryCard icon={<Users className="text-green-600" />} label="Audience" value="Students" sub="1,245 Recipients" />
                   <SummaryCard icon={<Send className="text-purple-600" />} label="Delivery Method" value="Email, Push, In-App" sub="3 Channels" />
                   <SummaryCard icon={<Eye className="text-orange-600" />} label="Status" value="Live" sub="Active" isLive />
                </div>

                <div className="mt-12 p-4 bg-blue-50/50 rounded-2xl flex items-center justify-center gap-3 text-blue-600 border border-blue-100">
                   <Info size={16} />
                   <p className="text-[10px] font-black uppercase tracking-widest">It may take a few minutes for the announcement to be delivered to all recipients.</p>
                </div>
             </div>

             {/* What&apos;s Next */}
             <div className="space-y-6">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">What&apos;s Next?</h3>
                <div className="space-y-3">
                   <NextAction icon={<BarChart2 className="text-blue-600" />} title="Track Performance" sub="Monitor views, opens, clicks, and engagement." btn="View Analytics" />
                   <NextAction icon={<History className="text-green-600" />} title="View Announcement History" sub="Check all past announcements and their performance." btn="View History" />
                   <NextAction icon={<Copy className="text-purple-600" />} title="Duplicate Announcement" sub="Save time by duplicating this announcement for future use." btn="Duplicate" />
                </div>
             </div>

             {/* Feedback */}
             <div className="p-8 bg-blue-50/30 rounded-3xl border border-blue-100 flex items-center justify-between">
                <div>
                   <p className="text-sm font-black text-blue-900 uppercase tracking-tighter mb-1">How was your experience creating this announcement?</p>
                   <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Your feedback helps us improve.</p>
                </div>
                <div className="flex items-center gap-4">
                   <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-blue-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all">
                      <ThumbsUp size={14} /> Good
                   </button>
                   <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-blue-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all">
                      <ThumbsDown size={14} /> Could be better
                   </button>
                </div>
             </div>
          </div>

          <div className="w-96 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Announcement Summary</h3>
                   <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[8px] font-black uppercase tracking-widest rounded-lg border border-green-100 flex items-center gap-1">
                      <div className="w-1 h-1 rounded-full bg-green-500" /> Live
                   </span>
                </div>
                <div className="space-y-4">
                   <DetailRow label="Title" value="Scholarship Program 2024" />
                   <DetailRow label="Type" value="News" />
                   <DetailRow label="Audience" value="Students" />
                   <DetailRow label="Scope" value="All Courses, All Batches, All Years" />
                   <DetailRow label="Published On" value="May 20, 2024 09:00 AM (IST)" />
                   <div className="flex justify-between items-center py-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Created By</span>
                      <div className="flex items-center gap-2">
                         <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" className="w-6 h-6 rounded-full bg-gray-100" alt="" />
                         <span className="text-[11px] font-black text-gray-900">Admin</span>
                      </div>
                   </div>
                   <DetailRow label="Delivery Channels" value="Email, Push, In-App" />
                </div>
                <button className="w-full mt-8 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                   <Eye size={14} /> View Announcement
                </button>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Delivery Status</h3>
                <div className="space-y-6">
                   <DeliveryRow icon={<Mail className="text-blue-600" />} label="Email" status="Sent" count="1,245" color="green" />
                   <DeliveryRow icon={<Bell className="text-orange-600" />} label="Push Notification" status="Sent" count="1,245" color="green" />
                   <DeliveryRow icon={<Smartphone className="text-purple-600" />} label="In-App Notification" status="Delivered" count="1,245" color="green" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                <div className="relative z-10">
                   <div className="p-3 bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 rounded-xl w-fit mb-4 transition-all">
                      <Headphones size={20} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-2">Need Help?</h3>
                   <p className="text-[11px] text-gray-400 font-medium leading-relaxed mb-6">Learn more about announcements and best practices.</p>
                   <button className="w-full py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs font-black text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                      View Help Center <ArrowRight size={14} />
                   </button>
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SummaryCard({ icon, label, value, sub, isLive }: any) {
   return (
      <div className="p-5 bg-gray-50/50 border border-gray-100 rounded-3xl">
         <div className="p-2.5 bg-white rounded-xl w-fit mb-4 shadow-sm">
            {icon}
         </div>
         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{label}</p>
         <div className="flex items-center gap-2">
            <span className="text-sm font-black text-gray-900">{value}</span>
            {isLive && (
               <span className="px-1.5 py-0.5 bg-green-50 text-green-600 text-[8px] font-black uppercase tracking-widest rounded border border-green-100 flex items-center gap-1">
                  <div className="w-1 h-1 rounded-full bg-green-500" /> Live
               </span>
            )}
         </div>
         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-1">{sub}</p>
      </div>
   )
}

function NextAction({ icon, title, sub, btn }: any) {
   return (
      <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between group hover:shadow-md transition-all">
         <div className="flex items-center gap-4">
            <div className="p-3 bg-gray-50 rounded-2xl group-hover:scale-110 transition-transform">
               {icon}
            </div>
            <div>
               <p className="text-sm font-black text-gray-900 uppercase tracking-tighter">{title}</p>
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{sub}</p>
            </div>
         </div>
         <button className="flex items-center gap-2 px-4 py-2 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all">
            {btn} <ArrowRight size={12} />
         </button>
      </div>
   )
}

function DetailRow({ label, value }: any) {
   return (
      <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter text-right max-w-[140px] truncate">{value}</span>
      </div>
   );
}

function DeliveryRow({ icon, label, status, count, color }: any) {
   return (
      <div className="flex items-center justify-between group">
         <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-50 rounded-lg group-hover:scale-110 transition-transform">
               {icon}
            </div>
            <div>
               <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none mb-1">{label}</p>
               <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{status} <span className={`text-${color}-600 ml-1`}>✓</span></p>
            </div>
         </div>
         <span className="text-[11px] font-black text-gray-900">{count}</span>
      </div>
   )
}
