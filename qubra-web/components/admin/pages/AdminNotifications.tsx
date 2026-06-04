"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  CheckCheck, Settings, Search, ChevronDown, 
  MoreVertical, ChevronLeft, ChevronRight,
  Bell, Mail, Smartphone, AtSign, Zap, 
  Info, AlertCircle, UserPlus, FileText,
  BarChart2, ArrowRight, Headphones, Megaphone
} from 'lucide-react';

const notifications = [
  { id: 1, title: 'Announcement Published', desc: '"Scholarship Program 2024" has been published successfully.', time: '2 min ago', unread: true, type: 'Announcement', icon: <Megaphone className="text-green-500" />, isNew: true },
  { id: 2, title: 'New Announcement Scheduled', desc: '"New Test Series Released" is scheduled to be published on May 10, 2024 at 09:30 AM.', time: '15 min ago', unread: true, type: 'System', icon: <Mail className="text-blue-500" /> },
  { id: 3, title: 'Push Notification Sent', desc: 'Your push notification has been sent to 1,245 users.', time: '1 hr ago', unread: true, type: 'System', icon: <Bell className="text-orange-500" /> },
  { id: 4, title: 'In-App Notification Delivered', desc: '"Referral Rewards Increased" in-app notification was delivered to 980 users.', time: '2 hr ago', unread: true, type: 'System', icon: <Smartphone className="text-purple-500" /> },
  { id: 5, title: 'New User Group Added', desc: 'The "Students - 2024 Batch" group has been added successfully.', time: '3 hr ago', unread: false, type: 'User', icon: <UserPlus className="text-green-500" /> },
  { id: 6, title: 'Weekly Report Ready', desc: 'Your weekly announcement analytics report is ready to view.', time: '5 hr ago', unread: false, type: 'Report', icon: <BarChart2 className="text-blue-500" /> },
  { id: 7, title: 'Announcement Expired', desc: '"System Maintenance Notice" has expired and is no longer visible to users.', time: 'Yesterday, 11:30 PM', unread: false, type: 'Announcement', icon: <AlertCircle className="text-orange-500" /> },
  { id: 8, title: 'You were mentioned', desc: 'John Doe mentioned you in a comment on "New Study Material Added".', time: 'Yesterday, 07:45 PM', unread: false, type: 'Mention', icon: <AtSign className="text-purple-500" /> },
  { id: 9, title: 'Subscription Updated', desc: 'Your notification preferences have been updated successfully.', time: 'May 18, 2024', unread: false, type: 'System', icon: <Zap className="text-green-500" /> },
  { id: 10, title: 'New User Registered', desc: 'A new user (Rahul Sharma) has registered on the platform.', time: 'May 18, 2024', unread: false, type: 'User', icon: <UserPlus className="text-blue-500" /> },
];

export function AdminNotifications() {
  const [activeTab, setActiveTab] = useState('All');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Notifications" breadcrumbs={['Dashboard', 'Engagement', 'Notifications']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Notifications</h2>
            <p className="text-gray-500 font-medium">Stay updated with important alerts and activities.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <CheckCheck className="w-4 h-4 text-green-500" />
                Mark all as read
             </button>
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Settings className="w-4 h-4 text-gray-400" />
                Notification Settings
             </button>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-6">
             {/* Tabs & Toolbar */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                <div className="px-8 pt-6 flex gap-8 border-b border-gray-50">
                   {['All', 'Unread', 'Important', 'Mentions'].map(tab => (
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

                <div className="px-8 py-4 bg-gray-50/30 border-b border-gray-50 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-4 h-4 rounded border border-gray-300" />
                      <div className="relative">
                         <select className="pl-4 pr-10 py-1.5 bg-white border border-gray-100 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-700 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/10">
                            <option>All Types</option>
                         </select>
                         <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
                      </div>
                   </div>
                   <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Sort by:</span>
                      <div className="relative">
                         <select className="pl-2 pr-10 py-1.5 bg-white border border-gray-100 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-700 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/10">
                            <option>Newest</option>
                         </select>
                         <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
                      </div>
                   </div>
                </div>

                {/* List */}
                <div className="divide-y divide-gray-50">
                   {notifications.map((notif, i) => (
                      <div key={notif.id} className={`px-8 py-5 flex items-start gap-6 hover:bg-gray-50/50 transition-colors group relative ${notif.unread ? 'bg-blue-50/10' : ''}`}>
                         <div className="flex items-center gap-4 shrink-0">
                            <div className="w-4 h-4 rounded border border-gray-300 group-hover:border-blue-400 transition-colors" />
                            <div className="p-3 bg-gray-50 text-gray-400 group-hover:bg-white transition-colors shadow-sm rounded-2xl">
                               {notif.icon}
                            </div>
                         </div>
                         <div className="flex-1 min-w-0 pt-1">
                            <div className="flex items-center gap-2 mb-1">
                               <h4 className="text-[13px] font-black text-gray-900 uppercase tracking-tighter">{notif.title}</h4>
                               {notif.isNew && (
                                  <span className="px-1.5 py-0.5 bg-green-50 text-green-600 text-[8px] font-black uppercase tracking-widest rounded border border-green-100">New</span>
                               )}
                            </div>
                            <p className="text-xs text-gray-500 font-medium leading-relaxed">{notif.desc}</p>
                         </div>
                         <div className="flex flex-col items-end gap-2 pt-1">
                            <div className="flex items-center gap-3">
                               <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{notif.time}</span>
                               {notif.unread && <div className="w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.4)]" />}
                               <button className="p-1.5 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                  <MoreVertical size={16} />
                               </button>
                            </div>
                         </div>
                      </div>
                   ))}
                </div>

                <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 10 of 24 notifications</p>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                    {[1, 2, 3].map(p => (
                      <button key={p} className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold text-xs ${p === 1 ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>{p}</button>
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
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Notification Summary</h3>
                <div className="space-y-6">
                   <SummaryItem label="Total Notifications" value="24" color="text-gray-900" />
                   <SummaryItem label="Unread" value="4" color="text-blue-600" />
                   <SummaryItem label="Important" value="2" color="text-orange-600" />
                   <SummaryItem label="This Week" value="18" color="text-gray-900" />
                   <SummaryItem label="This Month" value="42" color="text-gray-900" />
                </div>
                <button className="w-full mt-8 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                   <BarChart2 size={14} /> View Analytics <ArrowRight size={14} />
                </button>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Notification Preferences</h3>
                <div className="space-y-6">
                   <PreferenceToggle icon={<Mail size={14} />} label="Email Notifications" sub="Receive notifications via email" active />
                   <PreferenceToggle icon={<Bell size={14} />} label="Push Notifications" sub="Receive push notifications" active />
                   <PreferenceToggle icon={<Smartphone size={14} />} label="In-App Notifications" sub="Show notifications in the app" active />
                   <PreferenceToggle icon={<Megaphone size={14} />} label="Marketing Emails" sub="Receive updates and offers" />
                </div>
                <button className="w-full mt-8 py-3 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                   <Settings size={14} className="text-gray-400" /> Manage Preferences
                </button>
             </div>

             <div className="bg-blue-600 p-8 rounded-3xl shadow-xl shadow-blue-100 relative overflow-hidden group">
                <div className="relative z-10">
                   <p className="text-blue-100 text-[10px] font-black uppercase tracking-widest mb-1">Need Help?</p>
                   <h4 className="text-white font-black text-lg uppercase tracking-tighter mb-6">Learn more about notifications and how to manage them.</h4>
                   <button className="w-full py-3 bg-white text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                      Visit Help Center <ArrowRight size={14} />
                   </button>
                </div>
                <Bell className="absolute -bottom-4 -right-4 w-32 h-32 text-blue-500/20 group-hover:scale-110 transition-transform" />
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SummaryItem({ label, value, color }: any) {
   return (
      <div className="flex justify-between items-center group">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest group-hover:text-gray-900 transition-colors">{label}</span>
         <span className={`text-sm font-black uppercase tracking-tighter ${color}`}>{value}</span>
      </div>
   )
}

function PreferenceToggle({ icon, label, sub, active }: any) {
   return (
      <div className="flex items-center justify-between group">
         <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${active ? 'bg-blue-50 text-blue-600 shadow-sm' : 'bg-gray-50 text-gray-400'} transition-all`}>
               {icon}
            </div>
            <div>
               <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter leading-tight mb-0.5">{label}</p>
               <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none">{sub}</p>
            </div>
         </div>
         <button className={`w-10 h-5 rounded-full relative transition-all ${active ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'bg-gray-200'}`}>
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${active ? 'left-6' : 'left-1'}`} />
         </button>
      </div>
   )
}
