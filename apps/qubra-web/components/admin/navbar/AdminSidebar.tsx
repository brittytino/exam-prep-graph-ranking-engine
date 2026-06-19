'use client';

import React, { useState } from 'react';
import { 
  Home, Users, FileText, BookOpen, Layers, FolderOpen, Bookmark,
  BarChart2, PieChart, Activity, Megaphone, Bell, Mail,
  CreditCard, Tag, DollarSign, RefreshCw, Settings, Shield, Menu,
  ChevronRight, ExternalLink, X, ChevronLeft, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { LogoutDialog } from '../../common/LogoutDialog';

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  toggleSidebar: () => void;
  isMobileOpen: boolean;
  closeMobileMenu: () => void;
}

export function AdminSidebar({ 
  activeTab, 
  setActiveTab, 
  isCollapsed, 
  toggleSidebar,
  isMobileOpen,
  closeMobileMenu 
}: AdminSidebarProps) {
  const router = useRouter();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const sections = [
    {
      title: 'MANAGEMENT',
      items: [
        { id: 'pipeline', label: 'Data Pipeline', icon: <Activity size={18} /> },
        { id: 'users', label: 'Users', icon: <Users size={18} /> },
        { id: 'tests', label: 'Tests', icon: <FileText size={18} /> },
        { id: 'questions', label: 'Questions', icon: <BookOpen size={18} /> },
        { id: 'courses', label: 'Courses', icon: <Layers size={18} /> },
        { id: 'content', label: 'Content', icon: <FolderOpen size={18} /> },
        { id: 'materials', label: 'Materials', icon: <Menu size={18} /> },
        { id: 'submissions', label: 'Submissions', icon: <CheckCircle size={18} /> },
        { id: 'categories', label: 'Categories', icon: <Bookmark size={18} /> },
      ]
    },
    {
      title: 'ANALYTICS',
      items: [
        { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={18} /> },
        { id: 'test-analytics', label: 'Test Analytics', icon: <PieChart size={18} /> },
        { id: 'reports', label: 'Reports', icon: <FileText size={18} /> },
        { id: 'performance', label: 'Performance', icon: <Activity size={18} /> },
      ]
    },
    {
      title: 'ENGAGEMENT',
      items: [
        { id: 'announcements', label: 'Announcements', icon: <Megaphone size={18} /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
        { id: 'newsletter', label: 'Newsletter', icon: <Mail size={18} /> },
      ]
    },
    {
      title: 'FINANCE',
      items: [
        { id: 'payments', label: 'Payments', icon: <CreditCard size={18} /> },
        { id: 'coupons', label: 'Coupons & Offers', icon: <Tag size={18} /> },
        { id: 'transactions', label: 'Transactions', icon: <DollarSign size={18} /> },
        { id: 'refunds', label: 'Refunds', icon: <RefreshCw size={18} /> },
      ]
    },
    {
      title: 'SYSTEM',
      items: [
        { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
        { id: 'roles', label: 'Roles & Permissions', icon: <Shield size={18} /> },
        { id: 'logs', label: 'Activity Logs', icon: <Activity size={18} /> },
      ]
    }
  ];

  const sidebarContent = (
    <div className={`h-full flex flex-col bg-[#0F172A] border-r border-gray-800 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-gray-800/50">
        <div className={`flex items-center gap-3 overflow-hidden ${isCollapsed ? 'justify-center w-full' : ''}`}>
          <img src="/assets/Qubra-logo.png" alt="Qubra" className="h-8 w-auto flex-shrink-0" />
          {!isCollapsed && (
            <motion.h1 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-xl font-bold text-white tracking-tight"
            >
              Qubra
            </motion.h1>
          )}
        </div>
        {!isCollapsed && (
          <button onClick={toggleSidebar} className="hidden lg:block p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 transition-colors">
            <ChevronLeft size={18} />
          </button>
        )}
      </div>

      {/* Main Nav */}
      <div className="flex-1 overflow-y-auto no-scrollbar py-4 px-3 space-y-6">
        {/* Toggle button when collapsed */}
        {isCollapsed && (
          <div className="flex justify-center mb-4">
             <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 transition-colors">
              <Menu size={20} />
            </button>
          </div>
        )}

        <div>
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
              activeTab === 'dashboard' 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
              : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
            }`}
          >
            <Home size={20} className="flex-shrink-0" />
            {!isCollapsed && <span className="font-medium whitespace-nowrap">Dashboard</span>}
          </button>
        </div>

        {sections.map((section, idx) => (
          <div key={idx} className="space-y-2">
            {!isCollapsed && (
              <h3 className="px-3 text-[10px] font-bold text-gray-500 tracking-widest uppercase">
                {section.title}
              </h3>
            )}
            <div className="space-y-1">
              {section.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={isCollapsed ? item.label : ''}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                    activeTab === item.id || (activeTab.startsWith(item.id) && item.id !== 'dashboard')
                    ? 'bg-blue-600/10 text-blue-500' 
                    : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={activeTab === item.id ? 'text-blue-500' : 'text-gray-400'}>
                      {item.icon}
                    </span>
                    {!isCollapsed && <span className="font-medium text-sm whitespace-nowrap">{item.label}</span>}
                  </div>
                  {!isCollapsed && <ChevronRight size={14} className="opacity-40" />}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800/50">
        <button 
          onClick={() => setShowLogoutDialog(true)}
          className={`w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 transition-all group ${isCollapsed ? 'justify-center' : ''}`}
        >
          <img 
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" 
            alt="Admin" 
            className="w-8 h-8 rounded-full bg-gray-800 border border-gray-700 group-hover:border-red-500/50 transition-colors"
          />
          {!isCollapsed && (
            <div className="text-left overflow-hidden">
              <p className="text-white text-sm font-bold truncate group-hover:text-red-400 transition-colors">Admin User</p>
              <p className="text-[10px] text-gray-500 uppercase font-semibold">Logout Account</p>
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block flex-shrink-0 h-full overflow-hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed inset-y-0 left-0 w-72 z-[101] overflow-hidden"
            >
              <div className="h-full flex flex-col bg-[#0F172A]">
                <div className="p-4 flex items-center justify-between border-b border-gray-800/50">
                  <div className="flex items-center gap-3">
                    <img src="/assets/Qubra-logo.png" alt="Qubra" className="h-8 w-auto" />
                    <h1 className="text-xl font-bold text-white tracking-tight">Qubra</h1>
                  </div>
                  <button onClick={closeMobileMenu} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto no-scrollbar py-4 px-3 space-y-6">
                  {/* Dashboard */}
                  <button 
                    onClick={() => { setActiveTab('dashboard'); closeMobileMenu(); }}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                      activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800'
                    }`}
                  >
                    <Home size={20} />
                    <span className="font-medium">Dashboard</span>
                  </button>

                  {sections.map((section, idx) => (
                    <div key={idx} className="space-y-2">
                      <h3 className="px-3 text-[10px] font-bold text-gray-500 tracking-widest uppercase">
                        {section.title}
                      </h3>
                      <div className="space-y-1">
                        {section.items.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => { setActiveTab(item.id); closeMobileMenu(); }}
                            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                              activeTab === item.id || (activeTab.startsWith(item.id) && item.id !== 'dashboard')
                              ? 'bg-blue-600/10 text-blue-500' 
                              : 'text-gray-400 hover:bg-gray-800'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={activeTab === item.id ? 'text-blue-500' : 'text-gray-400'}>
                                {item.icon}
                              </span>
                              <span className="font-medium text-sm">{item.label}</span>
                            </div>
                            <ChevronRight size={14} className="opacity-40" />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 border-t border-gray-800/50">
                  <button 
                    onClick={() => setShowLogoutDialog(true)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 transition-colors"
                  >
                    <img 
                      src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" 
                      alt="Admin" 
                      className="w-10 h-10 rounded-full bg-gray-800"
                    />
                    <div className="text-left">
                      <p className="text-white text-sm font-bold">Admin User</p>
                      <p className="text-[10px] text-gray-500 uppercase font-semibold">Logout</p>
                    </div>
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <LogoutDialog 
        isOpen={showLogoutDialog}
        onClose={() => setShowLogoutDialog(false)}
        onConfirm={handleLogout}
      />
    </>
  );
}

