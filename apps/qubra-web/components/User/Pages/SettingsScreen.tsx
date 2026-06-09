'use client';

import React, { useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { 
  User, Settings, Bell, Shield, X,
  CreditCard, Edit2, Camera, Check,
  ChevronRight, Lock, Eye, Monitor,
  Trash2, Download, Globe, Moon, Type,
  ArrowRight, Zap, Loader2, AlertCircle
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

export function SettingsScreen() {
  const [activeTab, setActiveTab] = useState(0);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Profile editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.fullName || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const [settings, setSettings] = useState({
    locale: 'en',
    whatsappOptIn: false,
    marketingEmails: false,
  });

  React.useEffect(() => {
    fetch('/api/user/settings')
      .then(res => res.json())
      .then(data => {
        if (data.settings) {
          setSettings({
            locale: data.settings.locale || 'en',
            whatsappOptIn: !!data.settings.whatsappOptIn,
            marketingEmails: !!data.settings.marketingEmails
          });
        }
      })
      .catch(console.error);
  }, []);

  const updateSetting = async (key: string, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    try {
      await fetch('/api/user/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value })
      });
    } catch (e) {
      console.error('Failed to update setting', e);
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) return;
    setIsSaving(true);
    setSaveStatus('idle');
    try {
      const res = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: editName.trim() }),
      });
      if (!res.ok) throw new Error('Failed to save profile');
      setSaveStatus('success');
      setIsEditing(false);
      // Invalidate auth queries so the updated name is reflected everywhere
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 4000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      
      {/* Main Content */}
      <div className="flex-1 space-y-6">
        
        {/* Tabs */}
        <div className="border-b border-gray-100">
          <div className="flex gap-8">
            {['Account', 'Preferences', 'Notifications', 'Privacy & Security', 'Billing'].map((tab, i) => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(i)}
                className={`pb-4 text-sm font-bold transition-all relative ${activeTab === i ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {tab}
                {activeTab === i && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"></div>}
              </button>
            ))}
          </div>
        </div>

        {/* Profile Information */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
           <div className="flex justify-between items-start mb-10">
              <div className="flex gap-4">
                 <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <User size={20} />
                 </div>
                 <div>
                    <h3 className="font-bold text-[#0F172A] text-[17px]">Profile Information</h3>
                    <p className="text-gray-400 text-xs font-medium">Update your personal details and profile information.</p>
                 </div>
              </div>
              {!isEditing ? (
                <button onClick={() => { setEditName(user?.fullName || ''); setIsEditing(true); }} className="flex items-center gap-2 text-blue-600 text-xs font-bold border border-blue-100 px-4 py-2.5 rounded-xl hover:bg-blue-50 transition-all">
                   <Edit2 size={14} /> Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => setIsEditing(false)} className="flex items-center gap-2 text-gray-500 text-xs font-bold border border-gray-100 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-all">
                    <X size={14} /> Cancel
                  </button>
                  <button onClick={handleSaveProfile} disabled={isSaving} className="flex items-center gap-2 text-white text-xs font-bold bg-blue-600 px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-all disabled:opacity-60">
                    {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save Changes
                  </button>
                </div>
              )}
           </div>
           
           <div className="flex flex-col md:flex-row gap-12">
              <div className="relative group">
                 <img 
                    src={user?.profilePictureUrl || "https://ui-avatars.com/api/?name=" + (user?.fullName || 'User') + "&background=random"} 
                    className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-xl"
                    alt="Profile" 
                 />
                 <button className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center border-2 border-white shadow-lg group-hover:scale-110 transition-transform">
                    <Camera size={14} />
                 </button>
              </div>
              
              {saveStatus === 'success' && (
                 <div className="mb-4 flex items-center gap-2 text-emerald-600 bg-emerald-50 rounded-xl px-4 py-2.5 text-xs font-bold">
                   <Check size={14} /> Profile saved successfully!
                 </div>
               )}
               {saveStatus === 'error' && (
                 <div className="mb-4 flex items-center gap-2 text-red-600 bg-red-50 rounded-xl px-4 py-2.5 text-xs font-bold">
                   <AlertCircle size={14} /> Failed to save profile. Please try again.
                 </div>
               )}
               <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
                  <div>
                     <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-1">Full Name</p>
                     {isEditing ? (
                       <input
                         type="text"
                         value={editName}
                         onChange={e => setEditName(e.target.value)}
                         className="w-full text-sm font-bold text-[#0F172A] border border-blue-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-blue-100"
                         placeholder="Enter your full name"
                       />
                     ) : (
                       <div className="flex justify-between items-center group cursor-pointer">
                          <span className="text-sm font-bold text-[#0F172A]">{user?.fullName || 'Not provided'}</span>
                          <Edit2 size={12} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                       </div>
                     )}
                  </div>
                 <div>
                    <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-1">Mobile Number</p>
                    <div className="flex items-center gap-2">
                       <span className="text-sm font-bold text-[#0F172A]">{user?.phone || 'Not provided'}</span>
                       <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[8px] font-bold uppercase tracking-wider flex items-center gap-1">
                          Verified <Check size={10} strokeWidth={3} />
                       </span>
                    </div>
                 </div>
                 <div>
                    <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-1">Email Address</p>
                    <p className="text-sm font-bold text-[#0F172A]">{user?.email}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-1">Date of Birth</p>
                    <p className="text-sm font-bold text-[#0F172A]">12 Jan 2000</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-1">Exam</p>
                    <div className="flex justify-between items-center group cursor-pointer">
                       <span className="text-sm font-bold text-[#0F172A]">TNPSC Group 4</span>
                       <Edit2 size={12} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                 </div>
                 <div>
                    <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-1">Location</p>
                    <div className="flex justify-between items-center group cursor-pointer">
                       <span className="text-sm font-bold text-[#0F172A]">Chennai, Tamil Nadu</span>
                       <Edit2 size={12} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* Account Security */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-8">
           <div className="flex justify-between items-start mb-2">
              <div className="flex gap-4">
                 <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Shield size={20} />
                 </div>
                 <div>
                    <h3 className="font-bold text-[#0F172A] text-[17px]">Account Security</h3>
                    <p className="text-gray-400 text-xs font-medium">Keep your account secure and protected.</p>
                 </div>
              </div>
              <button className="flex items-center gap-2 text-blue-600 text-xs font-bold border border-blue-100 px-4 py-2.5 rounded-xl hover:bg-blue-50 transition-all">
                 <Lock size={14} /> Change Password
              </button>
           </div>
           
           <div className="space-y-6 pt-2">
              <button className="w-full flex items-center justify-between group py-1">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                       <Lock size={18} />
                    </div>
                    <div className="text-left">
                       <h4 className="text-sm font-bold text-[#0F172A]">Password</h4>
                       <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-0.5">Last changed on 10 Apr 2024</p>
                    </div>
                 </div>
                 <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-600 transition-all" />
              </button>

              <button className="w-full flex items-center justify-between group py-1">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                       <Monitor size={18} />
                    </div>
                    <div className="text-left">
                       <h4 className="text-sm font-bold text-[#0F172A]">Two-Factor Authentication</h4>
                       <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-0.5">Add an extra layer of security to your account.</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[8px] font-bold uppercase tracking-wider">Enabled</span>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-600 transition-all" />
                 </div>
              </button>

              <button className="w-full flex items-center justify-between group py-1">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                       <Eye size={18} />
                    </div>
                    <div className="text-left">
                       <h4 className="text-sm font-bold text-[#0F172A]">Login Sessions</h4>
                       <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-0.5">Manage your active sessions and devices.</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    <span className="text-blue-600 text-[10px] font-bold uppercase tracking-widest">3 Active Sessions</span>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-600 transition-all" />
                 </div>
              </button>
           </div>
        </div>

        {/* Account Management */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-8">
           <div className="flex gap-4 mb-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                 <Settings size={20} />
              </div>
              <div>
                 <h3 className="font-bold text-[#0F172A] text-[17px]">Account Management</h3>
                 <p className="text-gray-400 text-xs font-medium">Manage your account and data.</p>
              </div>
           </div>
           
           <div className="space-y-6 pt-2">
              <button className="w-full flex items-center justify-between group py-1">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-all">
                       <Trash2 size={18} />
                    </div>
                    <div className="text-left">
                       <h4 className="text-sm font-bold text-[#0F172A]">Delete Account</h4>
                       <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-0.5">Permanently delete your account and all data.</p>
                    </div>
                 </div>
                 <ChevronRight size={18} className="text-gray-300 group-hover:text-rose-500 transition-all" />
              </button>

              <button className="w-full flex items-center justify-between group py-1">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                       <Download size={18} />
                    </div>
                    <div className="text-left">
                       <h4 className="text-sm font-bold text-[#0F172A]">Download My Data</h4>
                       <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-0.5">Download all your data and account information.</p>
                    </div>
                 </div>
                 <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-600 transition-all" />
              </button>
           </div>
        </div>
        
        <div className="flex justify-between items-center py-4 px-2">
           <p className="text-[11px] font-bold text-gray-300 uppercase">© 2024 Qubra. All rights reserved.</p>
           <div className="flex gap-6">
              <button className="text-[11px] font-bold text-gray-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Terms of Use</button>
              <button className="text-[11px] font-bold text-gray-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Privacy Policy</button>
              <button className="text-[11px] font-bold text-gray-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Contact Us</button>
           </div>
        </div>
      </div>

      {/* Sidebar Content */}
      <div className="w-full lg:w-[320px] space-y-6">
        
        {/* Account Summary */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
           <div className="flex items-center gap-3 text-blue-600 mb-8">
              <User size={18} />
              <h3 className="font-bold text-sm uppercase tracking-widest">Account Summary</h3>
           </div>
           
           <div className="space-y-6 mb-8">
              <div className="flex justify-between items-center">
                 <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Member Since</span>
                 <span className="text-xs font-bold text-[#0F172A]">{user?.createdAt ? new Date(user.createdAt as string).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Unknown'}</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Account Status</span>
                 <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[8px] font-bold uppercase tracking-wider">Active</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Plan</span>
                 <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 text-[8px] font-bold uppercase tracking-wider">Free Plan</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Tests Completed</span>
                 <span className="text-xs font-bold text-[#0F172A]">24</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Study Streak</span>
                 <span className="text-xs font-bold text-blue-600">7 Days</span>
              </div>
           </div>
           
           <button className="w-full py-3.5 border border-blue-50 rounded-2xl text-blue-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-all">
              View My Progress <ArrowRight size={14} />
           </button>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
           <div className="flex items-center gap-3 text-purple-600 mb-8">
              <Zap size={20} />
              <h3 className="font-bold text-sm uppercase tracking-widest">Quick Actions</h3>
           </div>
           
           <div className="space-y-6">
              {[
                { label: 'Notification Settings', icon: <Bell size={16} />, color: 'text-blue-500', bg: 'bg-blue-50' },
                { label: 'Privacy Settings', icon: <Shield size={16} />, color: 'text-indigo-500', bg: 'bg-indigo-50' },
                { label: 'Blocked Users', icon: <X size={16} />, color: 'text-rose-500', bg: 'bg-rose-50' },
                { label: 'Communication Preferences', icon: <Globe size={16} />, color: 'text-emerald-500', bg: 'bg-emerald-50' },
              ].map((a, i) => (
                <button key={i} className="w-full flex items-center justify-between group">
                   <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-lg ${a.bg} ${a.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                         {a.icon}
                      </div>
                      <span className="text-[11px] font-bold text-[#0F172A]">{a.label}</span>
                   </div>
                   <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-600" />
                </button>
              ))}
           </div>
        </div>

        {/* App Preferences */}
         <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 text-orange-500 mb-8">
               <Settings size={18} />
               <h3 className="font-bold text-sm uppercase tracking-widest">App Preferences</h3>
            </div>
            
            <div className="space-y-6">
               <button 
                 onClick={() => updateSetting('locale', settings.locale === 'en' ? 'ta' : 'en')}
                 className="w-full flex items-center justify-between group"
               >
                  <div className="flex items-center gap-4">
                     <div className="w-8 h-8 rounded-lg bg-gray-50 text-gray-400 flex items-center justify-center">
                        <Globe size={16} />
                     </div>
                     <span className="text-[11px] font-bold text-[#0F172A]">Language</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <span className="text-[10px] font-bold text-gray-400 uppercase">{settings.locale === 'ta' ? 'Tamil' : 'English'}</span>
                     <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-600" />
                  </div>
               </button>

               <button 
                 onClick={() => updateSetting('whatsappOptIn', !settings.whatsappOptIn)}
                 className="w-full flex items-center justify-between group"
               >
                  <div className="flex items-center gap-4">
                     <div className="w-8 h-8 rounded-lg bg-gray-50 text-gray-400 flex items-center justify-center">
                        <Type size={16} />
                     </div>
                     <span className="text-[11px] font-bold text-[#0F172A]">WhatsApp Updates</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className={`w-8 h-4 rounded-full transition-colors relative ${settings.whatsappOptIn ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${settings.whatsappOptIn ? 'left-4.5 right-0.5 translate-x-[14px]' : 'left-0.5'}`} />
                     </div>
                  </div>
               </button>

               <button 
                 onClick={() => updateSetting('marketingEmails', !settings.marketingEmails)}
                 className="w-full flex items-center justify-between group"
               >
                  <div className="flex items-center gap-4">
                     <div className="w-8 h-8 rounded-lg bg-gray-50 text-gray-400 flex items-center justify-center">
                        <Globe size={16} />
                     </div>
                     <span className="text-[11px] font-bold text-[#0F172A]">Marketing Emails</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className={`w-8 h-4 rounded-full transition-colors relative ${settings.marketingEmails ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${settings.marketingEmails ? 'left-4.5 right-0.5 translate-x-[14px]' : 'left-0.5'}`} />
                     </div>
                  </div>
               </button>
            </div>
         </div>

      </div>
    </div>
  );
}
