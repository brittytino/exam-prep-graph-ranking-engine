"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  ChevronDown, Plus, Info, Layout, Globe, 
  ArrowRight, FileText, Save, Eye, PlayCircle,
  Bold, Italic, Underline, List, Link, Image as ImageIcon,
  Smile, User, Users, Calendar, Clock, Bell, Mail,
  MessageSquare, Pin, AlertCircle, Laptop, Smartphone,
  Trophy, Zap, Megaphone, Gift, Award, BookOpen, CheckCircle2
} from 'lucide-react';

export function AdminCreateAnnouncement() {
  const [activeTab, setActiveTab] = useState('Web');
  const [selectedType, setSelectedType] = useState('News');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Create Announcement" breadcrumbs={['Dashboard', 'Engagement', 'Announcements', 'Create Announcement']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Create Announcement</h2>
            <p className="text-gray-500 font-medium">Create and customize your announcement. Choose audience, content, and publish settings.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                Save as Draft
             </button>
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Eye className="w-4 h-4 text-gray-400" />
                Preview
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                Review & Publish <ArrowRight className="w-4 h-4" />
             </button>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* 1. Announcement Details */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
                   <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm">1</div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Announcement Details</h3>
                </div>

                <div className="space-y-6">
                   <div className="space-y-2">
                      <div className="flex justify-between items-center">
                         <Label required>Title</Label>
                         <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">24/100</span>
                      </div>
                      <input type="text" defaultValue="Scholarship Program 2024" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold" />
                   </div>

                   <div className="space-y-2">
                      <Label required>Message</Label>
                      <div className="border border-gray-100 rounded-xl overflow-hidden bg-gray-50">
                         <div className="flex items-center gap-1 p-2 border-b border-gray-100 bg-white">
                            <ToolbarButton icon={<Bold size={14} />} />
                            <ToolbarButton icon={<Italic size={14} />} />
                            <ToolbarButton icon={<Underline size={14} />} />
                            <div className="w-px h-4 bg-gray-100 mx-1" />
                            <ToolbarButton icon={<List size={14} />} />
                            <ToolbarButton icon={<Link size={14} />} />
                            <ToolbarButton icon={<ImageIcon size={14} />} />
                            <ToolbarButton icon={<Smile size={14} />} />
                         </div>
                         <textarea rows={8} className="w-full p-4 bg-transparent text-sm font-medium resize-none focus:outline-none" placeholder="Write your message here..." defaultValue={`We are excited to announce our Scholarship Program 2024!

This program is designed to support and reward talented students who demonstrate academic excellence and a passion for learning.

Key Highlights:
• Merit-based scholarships up to 100%
• Open to all active students
• Easy application process

Apply now and take the next step toward your bright future!`} />
                         <div className="p-2 text-right border-t border-gray-100/50">
                            <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">245/2000</span>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-3">
                      <Label>Announcement Type</Label>
                      <div className="grid grid-cols-5 gap-3">
                         <TypeCard label="General" icon={<Megaphone size={16} />} active={selectedType === 'General'} onClick={() => setSelectedType('General')} />
                         <TypeCard label="Alert" icon={<AlertCircle size={16} />} active={selectedType === 'Alert'} onClick={() => setSelectedType('Alert')} />
                         <TypeCard label="Update" icon={<Zap size={16} />} active={selectedType === 'Update'} onClick={() => setSelectedType('Update')} />
                         <TypeCard label="News" icon={<Award size={16} />} active={selectedType === 'News'} onClick={() => setSelectedType('News')} />
                         <TypeCard label="Promotion" icon={<Gift size={16} />} active={selectedType === 'Promotion'} onClick={() => setSelectedType('Promotion')} />
                      </div>
                   </div>
                </div>
             </div>

             {/* 2. Audience */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
                   <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm">2</div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Audience</h3>
                </div>

                <div className="grid grid-cols-2 gap-8">
                   <div className="space-y-3">
                      <Label required>Select Audience</Label>
                      <div className="relative">
                         <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold appearance-none">
                            <option>Students</option>
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                   </div>
                </div>

                <div className="space-y-3">
                   <Label>Additional Filters <span className="font-medium lowercase text-gray-300">(Optional)</span></Label>
                   <div className="flex flex-wrap gap-4">
                      <select className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold min-w-[140px] appearance-none">
                         <option>All Courses</option>
                      </select>
                      <select className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold min-w-[140px] appearance-none">
                         <option>All Batches</option>
                      </select>
                      <select className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold min-w-[140px] appearance-none">
                         <option>All Years</option>
                      </select>
                      <button className="flex items-center gap-2 px-4 py-3 border border-dashed border-gray-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all">
                         <Plus size={14} /> Add Filter
                      </button>
                   </div>
                </div>
             </div>

             {/* 3. Scheduling */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
                   <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm">3</div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Scheduling</h3>
                </div>

                <div className="space-y-4">
                   <div className="flex items-center gap-4 group cursor-pointer">
                      <div className="w-5 h-5 rounded-full border-2 border-blue-600 flex items-center justify-center">
                         <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
                      </div>
                      <div>
                         <p className="text-sm font-black text-gray-900">Publish Now</p>
                         <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Publish the announcement immediately</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-4 group cursor-pointer opacity-40">
                      <div className="w-5 h-5 rounded-full border-2 border-gray-200" />
                      <div>
                         <p className="text-sm font-black text-gray-900">Schedule for Later</p>
                         <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Choose a future date and time to publish</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <div className="w-96 shrink-0 space-y-6">
             {/* Preview */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                   <div className="flex items-center gap-2 border-b-2 border-blue-600 pb-3">
                      <Laptop size={14} className="text-blue-600" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Web</span>
                   </div>
                   <div className="flex items-center gap-2 pb-3 opacity-30">
                      <Smartphone size={14} className="text-gray-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Mobile App</span>
                   </div>
                   <div className="flex items-center gap-2 pb-3 opacity-30">
                      <Mail size={14} className="text-gray-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Email</span>
                   </div>
                </div>

                <div className="p-8 bg-gray-50/30 flex-1 min-h-[400px] flex items-center justify-center">
                   <div className="bg-white w-full rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                      <div className="p-8 flex flex-col items-center text-center">
                         <div className="p-4 bg-green-50 text-green-600 rounded-3xl mb-6">
                            <Award size={32} />
                         </div>
                         <span className="px-3 py-1 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg mb-4">News</span>
                         <h4 className="text-xl font-black text-gray-900 uppercase tracking-tighter mb-2">Scholarship Program 2024</h4>
                         <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-8 flex items-center gap-2">
                            May 20, 2024 <div className="w-1 h-1 rounded-full bg-gray-300" /> 09:00 AM
                         </p>

                         <div className="w-full text-left space-y-4">
                            <p className="text-xs text-gray-600 font-medium leading-relaxed">We are excited to announce our Scholarship Program 2024!</p>
                            <p className="text-xs text-gray-600 font-medium leading-relaxed">This program is designed to support and reward talented students who demonstrate academic excellence and a passion for learning.</p>
                            <div className="space-y-2">
                               <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Key Highlights:</p>
                               <div className="space-y-2">
                                  <div className="flex items-center gap-2 text-xs text-gray-600 font-medium"><CheckCircle2 size={14} className="text-green-500" /> Merit-based scholarships up to 100%</div>
                                  <div className="flex items-center gap-2 text-xs text-gray-600 font-medium"><CheckCircle2 size={14} className="text-green-500" /> Open to all active students</div>
                                  <div className="flex items-center gap-2 text-xs text-gray-600 font-medium"><CheckCircle2 size={14} className="text-green-500" /> Easy application process</div>
                               </div>
                            </div>
                         </div>
                         
                         <div className="w-full mt-8 p-4 bg-green-50 rounded-2xl flex items-start gap-3 text-left">
                            <Info size={16} className="text-green-600 shrink-0 mt-0.5" />
                            <p className="text-[10px] text-green-700 font-bold leading-relaxed">This is how your announcement will appear to the selected audience.</p>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="p-6 border-t border-gray-50 bg-blue-50/30">
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
                         <Users size={20} />
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Recipients Estimate</p>
                         <p className="text-xl font-black text-gray-900 leading-none">1,245 <span className="text-xs font-bold text-gray-400">Students</span></p>
                      </div>
                   </div>
                </div>
             </div>

             {/* Sidebar Config */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Announcement Summary</h3>
                <div className="space-y-4">
                   <SummaryRow label="Type" value="News" color="text-green-600" />
                   <SummaryRow label="Audience" value="Students" />
                   <SummaryRow label="Scope" value="All Courses, All Batches, All Years" />
                   <SummaryRow label="Publish" value="May 20, 2024 09:00 AM (IST)" />
                   <div className="flex justify-between items-center py-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Created By</span>
                      <div className="flex items-center gap-2">
                         <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" className="w-6 h-6 rounded-full bg-gray-100" alt="" />
                         <span className="text-[11px] font-black text-gray-900">Admin</span>
                      </div>
                   </div>
                   <SummaryRow label="Status" value="Draft" dot="bg-blue-600" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Publishing Settings</h3>
                <div className="space-y-6">
                   <SettingToggle label="Allow Comments" sub="Users will be able to comment on this announcement" active />
                   <SettingToggle label="Send Push Notification" sub="Notify users via push notification" active />
                   <SettingToggle label="Send Email" sub="Send announcement via email" active />
                   <SettingToggle label="Pin to Top" sub="Pin this announcement to the top of the list" />
                   <SettingToggle label="Set Expiry Date" sub="Automatically hide after expiry" />
                </div>
                <div className="mt-8 p-6 bg-orange-50 rounded-2xl border border-orange-100">
                   <p className="text-[10px] font-black text-orange-900 uppercase tracking-widest mb-1">Important Note</p>
                   <p className="text-[10px] text-orange-700 font-bold leading-relaxed">Once published, the announcement will be visible to the selected audience based on your settings.</p>
                </div>
             </div>

             <div className="bg-blue-600 p-8 rounded-3xl shadow-xl shadow-blue-100 relative overflow-hidden group">
                <div className="relative z-10">
                   <p className="text-blue-100 text-[10px] font-black uppercase tracking-widest mb-1">Need Help?</p>
                   <h4 className="text-white font-black text-lg uppercase tracking-tighter mb-6">Learn how announcements work and best practices.</h4>
                   <button className="w-full py-3 bg-white text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                      View Help Center <ArrowRight size={14} />
                   </button>
                </div>
                <Megaphone className="absolute -bottom-4 -right-4 w-32 h-32 text-blue-500/20 group-hover:scale-110 transition-transform" />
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

function ToolbarButton({ icon }: { icon: any }) {
   return (
      <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all">
         {icon}
      </button>
   );
}

function TypeCard({ label, icon, active, onClick }: any) {
   return (
      <button onClick={onClick} className={`flex flex-col items-start gap-2 p-4 rounded-2xl border transition-all ${active ? 'bg-blue-50 border-blue-600' : 'bg-white border-gray-100 hover:border-gray-200'}`}>
         <div className={`flex items-center justify-between w-full mb-1`}>
            <div className={`p-2 rounded-lg ${active ? 'bg-blue-100 text-blue-600' : 'bg-gray-50 text-gray-400'}`}>
               {icon}
            </div>
            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${active ? 'border-blue-600' : 'border-gray-200'}`}>
               {active && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
            </div>
         </div>
         <p className={`text-[10px] font-black uppercase tracking-widest ${active ? 'text-blue-900' : 'text-gray-900'}`}>{label}</p>
         <p className="text-[8px] text-gray-400 font-bold leading-tight text-left">Click to select this type</p>
      </button>
   );
}

function SummaryRow({ label, value, color = 'text-gray-900', dot }: any) {
   return (
      <div className="flex justify-between items-start py-2">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <div className="flex items-center gap-2 text-right">
            {dot && <div className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
            <span className={`text-[11px] font-black uppercase tracking-tighter ${color}`}>{value}</span>
         </div>
      </div>
   );
}

function SettingToggle({ label, sub, active }: any) {
   return (
      <div className="flex items-start gap-3 group cursor-pointer">
         <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-all ${active ? 'bg-blue-600 border-blue-600 shadow-sm' : 'bg-gray-50 border-gray-200'}`}>
            {active && <Check size={10} color="white" />}
         </div>
         <div>
            <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter leading-tight mb-1">{label}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-tight">{sub}</p>
         </div>
      </div>
   );
}

function Check({ size, color = 'currentColor' }: { size: number, color?: string }) {
   return (
     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
   );
}
