"use client";

import React from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  ArrowLeft, ArrowRight, Save, Send, CheckCircle2, 
  XCircle, Users, Info, Headphones, Laptop, 
  Smartphone, Mail, Award
} from 'lucide-react';

export function AdminAnnouncementsReview() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Review & Publish" breadcrumbs={['Dashboard', 'Engagement', 'Announcements', 'Create Announcement', 'Review & Publish']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Review & Publish</h2>
            <p className="text-gray-500 font-medium">Review your announcement details before publishing.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <ArrowLeft className="w-4 h-4" />
                Back
             </button>
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                Save as Draft
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                Publish Announcement <ArrowRight className="w-4 h-4" />
             </button>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* Announcement Preview */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Announcement Preview</h3>
                   <span className="px-2.5 py-1 bg-green-50 text-green-600 text-[9px] font-black uppercase tracking-widest rounded-lg border border-green-100 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Web Preview
                   </span>
                </div>
                <div className="p-12 bg-gray-50/30 flex items-center justify-center">
                   <div className="bg-white w-full max-w-2xl rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                      <div className="p-10 flex flex-col items-center text-center">
                         <div className="p-5 bg-green-50 text-green-600 rounded-3xl mb-8">
                            <Award size={40} />
                         </div>
                         <span className="px-3 py-1 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg mb-4">News</span>
                         <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tighter mb-2">Scholarship Program 2024</h4>
                         <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-10 flex items-center gap-2">
                            May 20, 2024 <div className="w-1.5 h-1.5 rounded-full bg-gray-300" /> 09:00 AM
                         </p>

                         <div className="w-full text-left space-y-5">
                            <p className="text-sm text-gray-600 font-medium leading-relaxed">We are excited to announce our Scholarship Program 2024!</p>
                            <p className="text-sm text-gray-600 font-medium leading-relaxed">This program is designed to support and reward talented students who demonstrate academic excellence and a passion for learning.</p>
                            <div className="space-y-3">
                               <p className="text-xs font-black text-gray-900 uppercase tracking-widest">Key Highlights:</p>
                               <div className="space-y-3">
                                  <div className="flex items-center gap-3 text-sm text-gray-600 font-medium"><CheckCircle2 size={16} className="text-green-500" /> Merit-based scholarships up to 100%</div>
                                  <div className="flex items-center gap-3 text-sm text-gray-600 font-medium"><CheckCircle2 size={16} className="text-green-500" /> Open to all active students</div>
                                  <div className="flex items-center gap-3 text-sm text-gray-600 font-medium"><CheckCircle2 size={16} className="text-green-500" /> Easy application process</div>
                               </div>
                            </div>
                            <p className="text-sm text-gray-600 font-medium leading-relaxed pt-4 border-t border-gray-50">Apply now and take the next step toward your bright future!</p>
                         </div>
                      </div>
                   </div>
                </div>
                <div className="px-8 py-6 border-t border-gray-50 flex items-center justify-center gap-12 bg-white">
                   <PreviewTab icon={<Laptop size={14} />} label="Web" active />
                   <PreviewTab icon={<Smartphone size={14} />} label="Mobile App" />
                   <PreviewTab icon={<Mail size={14} />} label="Email" />
                </div>
             </div>

             {/* Announcement Details */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Announcement Details</h3>
                <div className="grid grid-cols-2 gap-x-16 gap-y-6">
                   <div className="space-y-4">
                      <DetailRow label="Type" value="News" color="text-green-600" bg="bg-green-50" />
                      <DetailRow label="Title" value="Scholarship Program 2024" />
                      <DetailRow label="Audience" value="Students" />
                      <DetailRow label="Scope" value="All Courses, All Batches, All Years" />
                      <DetailRow label="Publish Date" value="May 20, 2024 at 09:00 AM (IST)" />
                      <div className="flex justify-between items-center py-2">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Created By</span>
                         <div className="flex items-center gap-2">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" className="w-6 h-6 rounded-full bg-gray-100" alt="" />
                            <span className="text-[11px] font-black text-gray-900">Admin</span>
                         </div>
                      </div>
                      <DetailRow label="Status" value="Draft" dot="bg-blue-600" />
                   </div>
                   <div className="space-y-4">
                      <DetailRow label="Allow Comments" value="Enabled" icon={<CheckCircle2 size={12} className="text-green-500" />} />
                      <DetailRow label="Send Push Notification" value="Enabled" icon={<CheckCircle2 size={12} className="text-green-500" />} />
                      <DetailRow label="Send Email" value="Enabled" icon={<CheckCircle2 size={12} className="text-green-500" />} />
                      <DetailRow label="Pin to Top" value="Disabled" icon={<XCircle size={12} className="text-gray-300" />} />
                      <DetailRow label="Set Expiry Date" value="Disabled" icon={<XCircle size={12} className="text-gray-300" />} />
                      <DetailRow label="Expiry" value="—" />
                   </div>
                </div>
             </div>
          </div>

          <div className="w-96 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Publishing Checklist</h3>
                <div className="space-y-6">
                   <CheckItem label="Title" status="Looks good" />
                   <CheckItem label="Message Content" status="Looks good" />
                   <CheckItem label="Audience" status="Students" />
                   <CheckItem label="Announcement Type" status="News" />
                   <CheckItem label="Schedule" status="May 20, 2024 09:00 AM" />
                   <CheckItem label="Publishing Options" status="3 of 5 enabled" />
                </div>
                <div className="mt-8 p-4 bg-green-50 rounded-2xl border border-green-100 flex items-start gap-3">
                   <CheckCircle2 size={18} className="text-green-600 shrink-0 mt-0.5" />
                   <p className="text-[11px] text-green-700 font-bold leading-relaxed">All good! Your announcement is ready to publish.</p>
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm overflow-hidden relative">
                <div className="flex items-center gap-4 mb-6 relative z-10">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                      <Users size={24} />
                   </div>
                   <div>
                      <p className="text-2xl font-black text-gray-900 leading-none">1,245</p>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Students</p>
                   </div>
                </div>
                <p className="text-[10px] text-gray-400 font-bold leading-relaxed mb-4 relative z-10 uppercase tracking-widest">This is an estimate of the users who will receive this announcement.</p>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-50/50 rounded-full blur-2xl" />
             </div>

             <div className="bg-orange-50/50 p-8 rounded-3xl border border-orange-100">
                <div className="flex items-center gap-3 mb-4">
                   <Info size={18} className="text-orange-600" />
                   <p className="text-[10px] font-black text-orange-900 uppercase tracking-widest">Important Note</p>
                </div>
                <p className="text-[10px] text-orange-700 font-bold leading-relaxed">Once published, this announcement will be visible to the selected audience based on your settings. You can edit or unpublish it anytime from the announcements list.</p>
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

function PreviewTab({ icon, label, active }: any) {
   return (
      <div className={`flex items-center gap-2 cursor-pointer transition-all ${active ? 'text-blue-600 border-b-2 border-blue-600 pb-1' : 'text-gray-400 hover:text-gray-600'}`}>
         {icon}
         <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      </div>
   )
}

function DetailRow({ label, value, color = 'text-gray-900', bg, dot, icon }: any) {
   return (
      <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
         <div className="flex items-center gap-2">
            {icon}
            {dot && <div className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
            <span className={`text-[11px] font-black uppercase tracking-tighter px-2 py-0.5 rounded ${bg} ${color}`}>{value}</span>
         </div>
      </div>
   );
}

function CheckItem({ label, status }: any) {
   return (
      <div className="flex items-center justify-between group">
         <div className="flex items-center gap-3">
            <CheckCircle2 size={16} className="text-green-500" />
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest group-hover:text-gray-900 transition-colors">{label}</span>
         </div>
         <span className="text-[10px] font-black text-gray-900 uppercase tracking-tighter">{status}</span>
      </div>
   )
}
