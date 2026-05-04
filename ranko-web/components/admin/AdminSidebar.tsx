import React from 'react';
import { 
  Home, Users, FileText, BookOpen, Layers, FolderOpen, Bookmark,
  BarChart2, PieChart, Activity, Megaphone, Bell, Mail,
  CreditCard, Tag, DollarSign, RefreshCw, Settings, Shield, Menu,
  ChevronRight, ExternalLink
} from 'lucide-react';

export function AdminSidebar({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (tab: string) => void }) {
  const sections = [
    {
      title: 'MANAGEMENT',
      items: [
        { id: 'users', label: 'Users', icon: <Users size={18} /> },
        { id: 'tests', label: 'Tests', icon: <FileText size={18} /> },
        { id: 'courses', label: 'Courses', icon: <BookOpen size={18} /> },
        { id: 'content', label: 'Content', icon: <Layers size={18} /> },
        { id: 'materials', label: 'Materials', icon: <FolderOpen size={18} /> },
        { id: 'categories', label: 'Categories', icon: <Menu size={18} /> },
        { id: 'bookmarks', label: 'Bookmarks', icon: <Bookmark size={18} /> },
      ]
    },
    {
      title: 'ANALYTICS',
      items: [
        { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={18} /> },
        { id: 'test-analytics', label: 'Test Analytics', icon: <PieChart size={18} /> },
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

  return (
    <aside className="w-64 h-screen bg-admin-sidebar text-gray-400 flex flex-col flex-shrink-0 border-r border-gray-800 overflow-y-auto custom-scrollbar font-sans">
      {/* Logo */}
      <div className="p-6 flex items-center gap-3 shrink-0">
        <div className="flex items-center justify-center w-8 h-8 rounded bg-blue-600 text-white font-bold relative overflow-hidden">
          <span className="relative z-10">R</span>
          <div className="absolute top-0 right-0 w-3 h-3 bg-orange-400 rounded-bl"></div>
        </div>
        <span className="text-white text-xl font-bold tracking-tight">Ranko</span>
      </div>

      {/* Main Nav */}
      <div className="px-4 pb-4">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg mb-6 transition-all ${
            activeTab === 'dashboard' 
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
            : 'hover:bg-gray-800 hover:text-gray-200'
          }`}
        >
          <Home size={20} />
          <span className="font-medium">Dashboard</span>
        </button>

        {sections.map((section, idx) => (
          <div key={idx} className="mb-6">
            <h3 className="px-4 text-xs font-semibold text-gray-500 tracking-wider mb-2 uppercase">
              {section.title}
            </h3>
            <div className="space-y-1">
              {section.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-2 rounded-lg transition-all ${
                    activeTab === item.id || (activeTab.startsWith(item.id) && item.id !== 'dashboard')
                    ? 'bg-blue-600/10 text-blue-500' 
                    : 'hover:bg-gray-800/50 hover:text-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={activeTab === item.id ? 'text-blue-500' : 'text-gray-500'}>{item.icon}</span>
                    <span className="font-medium text-sm">{item.label}</span>
                  </div>
                  <ChevronRight size={14} className="text-gray-600" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer / Profile */}
      <div className="mt-auto p-4 border-t border-gray-800/50 shrink-0">
        <button className="w-full flex items-center justify-between px-4 py-2 rounded-lg border border-gray-800 text-xs font-medium text-gray-400 hover:bg-gray-800 transition-colors mb-4">
          <div className="flex items-center gap-2">
            <ExternalLink size={14} />
            Visit Website
          </div>
          <ChevronRight size={12} />
        </button>

        <button className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-gray-800 transition-colors">
          <div className="flex items-center gap-3">
            <img 
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" 
              alt="Admin" 
              className="w-10 h-10 rounded-full bg-gray-800 border-2 border-blue-500/20"
            />
            <div className="text-left">
              <p className="text-white text-sm font-bold">Admin</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Super Administrator</p>
            </div>
          </div>
          <ChevronRight size={14} className="text-gray-600" />
        </button>
      </div>
    </aside>
  );
}
