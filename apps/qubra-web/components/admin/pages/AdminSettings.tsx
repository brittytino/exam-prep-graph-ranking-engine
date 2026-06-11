'use client';

import React, { useState } from 'react';
import { 
  Settings, Globe, Mail, MessageSquare, CreditCard,
  Layers, Shield, Bell, BookOpen, HardDrive,
  Languages, Zap, Sliders, Save, Info,
  CheckCircle2, ChevronRight, Database, Terminal, FileText,
  Code, Headphones, ExternalLink, Clock,
  Calendar, Monitor, Lock, UserPlus,
  RefreshCw, Key, ShieldAlert, Fingerprint, Eye, EyeOff, Smartphone
} from 'lucide-react';

export function AdminSettings() {
  const [activeNav, setActiveNav] = useState('General');
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const navItems = [
    { id: 'General', icon: <Settings size={16} /> },
    { id: 'Security', icon: <Shield size={16} /> },
    { id: 'Notification Settings', icon: <Bell size={16} /> },
    { id: 'Payment Settings', icon: <CreditCard size={16} /> },
    { id: 'Integrations', icon: <Layers size={16} /> },
    { id: 'Site Identity', icon: <Globe size={16} /> },
    { id: 'Email Settings', icon: <Mail size={16} /> },
    { id: 'SMS Settings', icon: <MessageSquare size={16} /> },
    { id: 'Exam Settings', icon: <Monitor size={16} /> },
    { id: 'Content Settings', icon: <BookOpen size={16} /> },
    { id: 'Storage Settings', icon: <HardDrive size={16} /> },
    { id: 'Localization', icon: <Languages size={16} /> },
    { id: 'Maintenance Mode', icon: <Zap size={16} /> },
    { id: 'Advanced Settings', icon: <Sliders size={16} /> },
  ];

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }, 800);
  };

  const renderContent = () => {
    switch (activeNav) {
      case 'General': return <GeneralSettings />;
      case 'Security': return <SecuritySettings />;
      case 'Notification Settings': return <NotificationSettings />;
      case 'Payment Settings': return <PaymentSettings />;
      case 'Integrations': return <IntegrationSettings />;
      default: return <PlaceholderSettings title={activeNav} />;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-20 right-8 bg-gray-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 z-50 animate-in fade-in slide-in-from-top-5">
          <CheckCircle2 className="text-green-400 w-5 h-5" />
          <div>
            <p className="text-sm font-bold">Settings Saved</p>
            <p className="text-[11px] text-gray-400 font-medium">Your changes have been applied successfully.</p>
          </div>
        </div>
      )}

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

          {/* Main Content Area */}
          <div className="flex-1 min-w-0 space-y-8">
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden min-h-[600px] flex flex-col">
                <div className="px-8 py-6 border-b border-gray-50 bg-white flex justify-between items-center shrink-0">
                   <div>
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">{activeNav}</h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Manage configuration for {activeNav.toLowerCase()}.</p>
                   </div>
                   <button 
                     onClick={handleSave}
                     disabled={isSaving}
                     className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100 disabled:opacity-70 disabled:cursor-not-allowed"
                   >
                      {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      {isSaving ? 'Saving...' : 'Save Changes'}
                   </button>
                </div>
                
                {/* Dynamic Content */}
                <div className="p-8 flex-1">
                  {renderContent()}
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


/* ── Sub-Pages for Settings ── */

function GeneralSettings() {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <SettingItem icon={<Monitor className="text-blue-500" />} title="Site Name" sub="This name will be shown on the platform.">
        <input type="text" defaultValue="Ranko" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
      </SettingItem>
      <SettingItem icon={<Zap className="text-purple-500" />} title="Site Tagline" sub="This tagline will be shown on the platform.">
        <input type="text" defaultValue="Learn. Practice. Succeed." className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
      </SettingItem>
      <SettingItem icon={<Mail className="text-orange-500" />} title="Admin Email" sub="Primary email address for system notifications.">
        <input type="email" defaultValue="admin@ranko.com" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
      </SettingItem>
      <SettingItem icon={<Clock className="text-blue-500" />} title="Time Zone" sub="Select the default time zone for the platform.">
        <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none">
           <option>(GMT +05:30) Asia/Kolkata</option>
           <option>(GMT +00:00) UTC</option>
        </select>
      </SettingItem>
      <div className="h-px bg-gray-50 my-4" />
      <SettingToggle icon={<UserPlus className="text-green-500" />} title="Allow User Registration" sub="Allow new users to register on the platform." active={true} />
      <SettingToggle icon={<Zap className="text-rose-500" />} title="Enable Maintenance Mode" sub="Put the platform into maintenance mode." active={false} />
      <SettingToggle icon={<Code className="text-blue-600" />} title="Show Powered By Ranko" sub="Show 'Powered by Ranko' in the footer." active={true} />
    </div>
  );
}

function SecuritySettings() {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl flex items-start gap-3 mb-6">
        <ShieldAlert className="text-yellow-600 w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-yellow-800 uppercase tracking-widest">Security Recommendation</h4>
          <p className="text-sm font-medium text-yellow-700 mt-1">We recommend enforcing Two-Factor Authentication for all Admin and Moderator roles.</p>
        </div>
      </div>
      <SettingToggle icon={<Lock className="text-blue-500" />} title="Require 2FA for Admins" sub="Mandatory two-factor authentication for high-privilege roles." active={true} />
      <SettingToggle icon={<Fingerprint className="text-purple-500" />} title="Biometric Login Support" sub="Allow WebAuthn and passkeys for users." active={false} />
      <SettingItem icon={<Key className="text-orange-500" />} title="Session Timeout" sub="Automatically log out inactive users.">
        <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none">
           <option>30 Minutes</option>
           <option>1 Hour</option>
           <option>4 Hours</option>
           <option>Never</option>
        </select>
      </SettingItem>
      <SettingItem icon={<Globe className="text-green-500" />} title="Allowed IP Addresses" sub="Restrict admin access to specific IP ranges (leave blank for anywhere).">
         <textarea rows={3} placeholder="e.g. 192.168.1.1/24" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none"></textarea>
      </SettingItem>
    </div>
  );
}

function NotificationSettings() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2 mb-4">Email Notifications</h4>
      <SettingToggle icon={<Mail className="text-blue-500" />} title="New User Registration" sub="Send an email when a new user signs up." active={true} />
      <SettingToggle icon={<CreditCard className="text-green-500" />} title="Successful Payments" sub="Receive emails for successful course purchases." active={true} />
      <SettingToggle icon={<ShieldAlert className="text-rose-500" />} title="Security Alerts" sub="Get notified of failed login attempts or password resets." active={true} />
      
      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2 mb-4 mt-8">System Notifications</h4>
      <SettingToggle icon={<BookOpen className="text-purple-500" />} title="New Course Submissions" sub="Notify when creators submit a new course for review." active={true} />
      <SettingToggle icon={<MessageSquare className="text-orange-500" />} title="Support Tickets" sub="Push notifications for new support requests." active={false} />
    </div>
  );
}

function PaymentSettings() {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <SettingItem icon={<CreditCard className="text-blue-500" />} title="Default Currency" sub="Base currency for all transactions.">
        <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none">
           <option>INR - Indian Rupee (₹)</option>
           <option>USD - US Dollar ($)</option>
        </select>
      </SettingItem>
      <div className="h-px bg-gray-50 my-4" />
      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Payment Gateways</h4>
      <div className="grid grid-cols-2 gap-4">
        <div className="border border-gray-200 rounded-xl p-5 flex flex-col items-start gap-4 hover:border-blue-300 transition-all cursor-pointer relative overflow-hidden group bg-white shadow-sm">
          <div className="absolute top-4 right-4"><div className="w-3 h-3 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div></div>
          <h5 className="font-bold text-lg text-gray-900">Razorpay</h5>
          <p className="text-xs font-medium text-gray-500 leading-relaxed">Active for UPI, Cards, and Netbanking in India.</p>
          <button className="text-xs font-bold text-blue-600 uppercase tracking-widest mt-2">Configure</button>
        </div>
        <div className="border border-gray-200 rounded-xl p-5 flex flex-col items-start gap-4 hover:border-blue-300 transition-all cursor-pointer bg-gray-50/50">
          <div className="absolute top-4 right-4"><div className="w-3 h-3 bg-gray-300 rounded-full"></div></div>
          <h5 className="font-bold text-lg text-gray-900">Stripe</h5>
          <p className="text-xs font-medium text-gray-500 leading-relaxed">Inactive. Configure for international credit card payments.</p>
          <button className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-2">Connect</button>
        </div>
      </div>
      <SettingItem icon={<FileText className="text-purple-500" />} title="Tax Rate (%)" sub="Default GST/Tax percentage applied to purchases.">
        <input type="number" defaultValue="18" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
      </SettingItem>
    </div>
  );
}

function IntegrationSettings() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2 mb-4">Marketing & Analytics</h4>
      <IntegrationCard name="Google Analytics 4" status="Connected" desc="Track user behavior and site traffic." icon="📊" />
      <IntegrationCard name="Facebook Pixel" status="Not Connected" desc="Track ad conversions and build audiences." icon="🎯" />
      <IntegrationCard name="Mailchimp" status="Connected" desc="Sync newsletter subscribers automatically." icon="📧" />
      
      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2 mb-4 mt-8">Communication</h4>
      <IntegrationCard name="Twilio SMS" status="Not Connected" desc="Send SMS OTPs and alerts." icon="💬" />
      <IntegrationCard name="Slack" status="Connected" desc="Send admin notifications to a Slack channel." icon="📱" />
    </div>
  );
}

function IntegrationCard({ name, status, desc, icon }: any) {
  const isConnected = status === 'Connected';
  return (
    <div className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-2xl border border-gray-100">
          {icon}
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h5 className="font-bold text-sm text-gray-900">{name}</h5>
            <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${isConnected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
              {status}
            </span>
          </div>
          <p className="text-xs font-medium text-gray-500">{desc}</p>
        </div>
      </div>
      <button className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${isConnected ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}>
        {isConnected ? 'Manage' : 'Connect'}
      </button>
    </div>
  );
}

function PlaceholderSettings({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center animate-in fade-in duration-300">
      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
        <Code className="text-gray-300 w-10 h-10" />
      </div>
      <h4 className="text-xl font-bold text-gray-900 mb-2">{title} Configuration</h4>
      <p className="text-sm font-medium text-gray-500 max-w-md">This configuration module is currently being updated. Additional options will be available in the next release.</p>
    </div>
  );
}

/* ── Reusable UI Components ── */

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

function SettingToggle({ icon, title, sub, active: initialActive }: any) {
   const [active, setActive] = useState(initialActive);
   return (
      <div 
        onClick={() => setActive(!active)}
        className="flex items-center justify-between p-4 bg-white border border-gray-50 rounded-2xl hover:bg-gray-50/50 transition-all group cursor-pointer"
      >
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
      orange: 'text-orange-500 bg-orange-50 hover:border-orange-200',
      green: 'text-green-500 bg-green-50 hover:border-green-200',
      rose: 'text-rose-500 bg-rose-50 hover:border-rose-200',
      blue: 'text-blue-500 bg-blue-50 hover:border-blue-200',
   };
   return (
      <button className={`w-full flex items-center justify-between p-3.5 bg-white border border-gray-50 rounded-2xl shadow-sm transition-all group text-left ${colors[color]}`}>
         <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg transition-transform group-hover:scale-110 bg-white shadow-sm`}>
               {icon}
            </div>
            <div>
               <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none mb-0.5">{label}</p>
               <p className="text-[8px] text-gray-500 font-bold uppercase tracking-widest leading-none">{sub}</p>
            </div>
         </div>
         <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
      </button>
   );
}
