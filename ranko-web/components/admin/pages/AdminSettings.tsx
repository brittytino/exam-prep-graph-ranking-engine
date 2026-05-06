"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Settings, Globe, Mail, MessageSquare, CreditCard,
  Layers, Shield, Bell, BookOpen, HardDrive,
  Languages, Zap, Sliders, Save, Info,
  CheckCircle2, ChevronRight, Database, Terminal,FileText,
  Code, Headphones, ExternalLink, Moon, Clock,
  Calendar, Monitor, Smartphone, Lock, UserPlus,
  RefreshCw, Power
} from 'lucide-react';

export function AdminSettings() {
  const [activeNav, setActiveNav] = useState('General');

  const navItems = [
    { id: 'General', icon: <Settings size={16} /> },
    { id: 'Site Identity', icon: <Globe size={16} /> },
    { id: 'Email Settings', icon: <Mail size={16} /> },
    { id: 'SMS Settings', icon: <MessageSquare size={16} /> },
    { id: 'Payment Settings', icon: <CreditCard size={16} /> },
    { id: 'Integrations', icon: <Layers size={16} /> },
    { id: 'Security', icon: <Shield size={16} /> },
    { id: 'Notification Settings', icon: <Bell size={16} /> },
    { id: 'Exam Settings', icon: <Monitor size={16} /> },
    { id: 'Content Settings', icon: <BookOpen size={16} /> },
    { id: 'Storage Settings', icon: <HardDrive size={16} /> },
    { id: 'Localization', icon: <Languages size={16} /> },
    { id: 'Maintenance Mode', icon: <Zap size={16} /> },
    { id: 'Advanced Settings', icon: <Sliders size={16} /> },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Settings" breadcrumbs={['Dashboard', 'Settings']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-1">Settings</h2>
          <p className="text-gray-500 font-medium">Manage your platform preferences and configurations.</p>
        </div>

        <div className="flex gap-8">
          {/* Settings Navigation */}
          <div className="w-64 shrink-0">
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-2">
                {navItems.map(item => (
                   <button
                      key={item.id}
                      onClick={() => setActiveNav(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all group ${
                         activeNav === item.id ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                   >
                      <div className={`transition-transform group-hover:scale-110 ${activeNav === item.id ? 'text-blue-600' : 'text-gray-400'}`}>
                         {item.icon}
                      </div>
                      <span className="text-[11px] font-black uppercase tracking-widest leading-none">{item.id}</span>
                   </button>
                ))}
             </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0 space-y-8">
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-50 bg-white flex justify-between items-center">
                   <div>
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">General Settings</h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Manage basic platform settings and preferences.</p>
                   </div>
                   <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                      <Save className="w-4 h-4" />
                      Save Changes
                   </button>
                </div>

                <div className="p-8 space-y-8">
                   <SettingItem 
                      icon={<Monitor className="text-blue-500" />} 
                      title="Site Name" 
                      sub="This name will be shown on the platform."
                   >
                      <input type="text" defaultValue="Ranko" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
                   </SettingItem>

                   <SettingItem 
                      icon={<Zap className="text-purple-500" />} 
                      title="Site Tagline" 
                      sub="This tagline will be shown on the platform."
                   >
                      <input type="text" defaultValue="Learn. Practice. Succeed." className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
                   </SettingItem>

                   <SettingItem 
                      icon={<Mail className="text-orange-500" />} 
                      title="Admin Email" 
                      sub="Primary email address for system notifications."
                   >
                      <input type="email" defaultValue="admin@ranko.com" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
                   </SettingItem>

                   <SettingItem 
                      icon={<Clock className="text-blue-500" />} 
                      title="Time Zone" 
                      sub="Select the default time zone for the platform."
                   >
                      <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none">
                         <option>(GMT +05:30) Asia/Kolkata</option>
                      </select>
                   </SettingItem>

                   <SettingItem 
                      icon={<Calendar className="text-indigo-500" />} 
                      title="Date Format" 
                      sub="Select the date format to be used."
                   >
                      <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none">
                         <option>May 20, 2024 (MMM DD, YYYY)</option>
                      </select>
                   </SettingItem>

                   <SettingItem 
                      icon={<Clock className="text-purple-500" />} 
                      title="Time Format" 
                      sub="Select the time format to be used."
                   >
                      <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none">
                         <option>12 Hour (01:30 PM)</option>
                      </select>
                   </SettingItem>

                   <div className="h-px bg-gray-50 my-4" />

                   <SettingToggle icon={<UserPlus className="text-green-500" />} title="Allow User Registration" sub="Allow new users to register on the platform." active />
                   <SettingToggle icon={<Mail className="text-orange-500" />} title="Email Verification" sub="Require email verification for new user registration." active />
                   <SettingToggle icon={<Lock className="text-blue-500" />} title="Two-Factor Authentication" sub="Enable two-factor authentication for admin accounts." active />
                   <SettingToggle icon={<Zap className="text-rose-500" />} title="Enable Maintenance Mode" sub="Put the platform into maintenance mode." />
                   <SettingToggle icon={<Code className="text-blue-600" />} title="Show Powered By Ranko" sub="Show 'Powered by Ranko' in the footer." active />
                </div>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                      <Globe size={20} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Site Information</h3>
                </div>
                <div className="space-y-4">
                   <InfoRow label="Current Version" value="v2.4.1" />
                   <InfoRow label="Last Updated" value="May 20, 2024 10:30 AM" />
                   <div className="flex justify-between items-center py-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Environment</span>
                      <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-green-100">Production</span>
                   </div>
                   <InfoRow label="Server Time" value="May 20, 2024 10:30 AM" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Quick Links</h3>
                <div className="space-y-3">
                   <QuickLink icon={<RefreshCw size={14} />} label="Clear Cache" sub="Clear system cache and temporary files." color="orange" />
                   <QuickLink icon={<Database size={14} />} label="Backup Database" sub="Download a backup of your database." color="green" />
                   <QuickLink icon={<Terminal size={14} />} label="System Logs" sub="View system activity and error logs." color="rose" />
                   <QuickLink icon={<FileText size={14} />} label="API Documentation" sub="View API documentation and endpoints." color="blue" />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                <div className="relative z-10">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl w-fit mb-6">
                      <Headphones size={20} />
                   </div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-2">Need Help?</h3>
                   <p className="text-[11px] text-gray-400 font-medium leading-relaxed mb-8">If you face any issues with settings or need help, feel free to contact our support team.</p>
                   <button className="w-full py-3 bg-white border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                      Contact Support <ExternalLink size={14} />
                   </button>
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SettingItem({ icon, title, sub, children }: any) {
   return (
      <div className="flex gap-6 items-start">
         <div className="p-3 bg-gray-50 rounded-2xl text-gray-400 shadow-sm shrink-0">
            {icon}
         </div>
         <div className="flex-1 grid grid-cols-3 gap-8">
            <div className="col-span-1 pt-1">
               <h4 className="text-[11px] font-black text-gray-900 uppercase tracking-widest mb-1">{title}</h4>
               <p className="text-[10px] text-gray-400 font-bold leading-tight uppercase tracking-widest">{sub}</p>
            </div>
            <div className="col-span-2">
               {children}
            </div>
         </div>
      </div>
   );
}

function SettingToggle({ icon, title, sub, active }: any) {
   return (
      <div className="flex items-center justify-between p-4 bg-white border border-gray-50 rounded-2xl hover:bg-gray-50/50 transition-all group">
         <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl shadow-sm border border-gray-50 group-hover:scale-110 transition-transform">
               {icon}
            </div>
            <div>
               <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest leading-none mb-1">{title}</p>
               <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none">{sub}</p>
            </div>
         </div>
         <button className={`w-10 h-5 rounded-full relative transition-all ${active ? 'bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.3)]' : 'bg-gray-200'}`}>
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${active ? 'left-6' : 'left-1'}`} />
         </button>
      </div>
   );
}

function InfoRow({ label, value }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
         <span className="text-[11px] font-black uppercase tracking-tighter text-gray-900 text-right">{value}</span>
      </div>
   );
}

function QuickLink({ icon, label, sub, color }: any) {
   const colors: any = {
      orange: 'text-orange-500 bg-orange-50',
      green: 'text-green-500 bg-green-50',
      rose: 'text-rose-500 bg-rose-50',
      blue: 'text-blue-500 bg-blue-50',
   };
   return (
      <button className="w-full flex items-center justify-between p-3.5 bg-white border border-gray-50 rounded-2xl hover:border-blue-100 hover:shadow-sm transition-all group text-left">
         <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg transition-transform group-hover:scale-110 ${colors[color]}`}>
               {icon}
            </div>
            <div>
               <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none mb-0.5">{label}</p>
               <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest leading-none">{sub}</p>
            </div>
         </div>
         <ChevronRight size={14} className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
      </button>
   );
}
