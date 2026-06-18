'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Search, Bell, Settings, LogOut, ChevronRight,
  Home, X, MessageSquare, Sparkles, LayoutGrid
} from 'lucide-react';
import { LogoutDialog } from '../../Common/LogoutDialog';
import { useRouter } from 'next/navigation';

interface AdminTopNavProps {
  activeTab: string;
  breadcrumbs?: string[];
  setActiveTab?: (tab: string) => void;
}

const QUICK_LINKS = [
  { label: 'Dashboard',  tab: 'dashboard',  emoji: '🏠' },
  { label: 'Users',      tab: 'users',      emoji: '👥' },
  { label: 'Courses',    tab: 'courses',    emoji: '📚' },
  { label: 'Payments',   tab: 'payments',   emoji: '💳' },
  { label: 'Analytics',  tab: 'analytics',  emoji: '📊' },
  { label: 'Settings',   tab: 'settings',   emoji: '⚙️'  },
];

const NOTIFICATIONS = [
  { id: 1, emoji: '👤', title: 'New user registered',         sub: 'Karthik R. joined Qubra',          time: '2 min ago',  unread: true  },
  { id: 2, emoji: '💳', title: 'Payment TXN10024 completed',  sub: '₹4,999 · Visa **** 4242',          time: '15 min ago', unread: true  },
  { id: 3, emoji: '📋', title: 'New creator submission',       sub: 'Review pending approval',           time: '1 hr ago',   unread: false },
];

export function AdminTopNav({ activeTab, breadcrumbs, setActiveTab }: AdminTopNavProps) {
  const [showLogout,  setShowLogout]  = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [showNotifs,  setShowNotifs]  = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const router    = useRouter();

  /* ── Keyboard shortcuts ── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => searchRef.current?.focus(), 50);
      }
      if (e.key === 'Escape') { setSearchOpen(false); setShowNotifs(false); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const openSearch = () => {
    setSearchOpen(true);
    setTimeout(() => searchRef.current?.focus(), 50);
  };

  const navigate = (tab: string) => {
    setActiveTab?.(tab);
    router.push(`/admin/${tab}`);
    setSearchOpen(false);
  };

  const unreadCount = NOTIFICATIONS.filter(n => n.unread).length;

  return (
    <>
      {/* ════════════════════════════════════════
          TOP NAV BAR
      ════════════════════════════════════════ */}
      <nav className="h-[65px] bg-white border-b border-gray-100 flex items-center justify-between px-6 shrink-0 z-40">

        {/* ── LEFT: Breadcrumb ── */}
        <div className="flex items-center gap-1.5 min-w-0 select-none">
          <button
            onClick={() => navigate('dashboard')}
            title="Dashboard"
            className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all shrink-0"
          >
            <Home size={16} strokeWidth={2.2} />
          </button>

          {breadcrumbs && breadcrumbs.length > 0 && breadcrumbs.map((crumb, i) => {
            const isLast = i === breadcrumbs.length - 1;
            return (
              <React.Fragment key={i}>
                <ChevronRight size={12} strokeWidth={2} className="text-gray-300 shrink-0" />
                <span
                  onClick={() => !isLast && i === 0 && navigate('dashboard')}
                  className={`text-[13.5px] leading-none truncate transition-colors ${
                    isLast
                      ? 'font-semibold text-gray-800 cursor-default'
                      : 'font-medium text-gray-400 hover:text-blue-500 cursor-pointer'
                  }`}
                >
                  {crumb}
                </span>
              </React.Fragment>
            );
          })}
        </div>

        {/* ── RIGHT: Actions ── */}
        <div className="flex items-center gap-1 shrink-0">

          {/* Search trigger */}
          <button
            onClick={openSearch}
            className="hidden md:flex items-center gap-2 h-10 px-3.5 bg-gray-50 hover:bg-gray-100 border border-gray-200/80 rounded-xl text-gray-400 transition-all group w-[215px]"
          >
            <Search size={14} className="shrink-0 group-hover:text-blue-500 transition-colors" />
            <span className="flex-1 text-left text-[12px] font-medium">Search anything...</span>
            <div className="flex items-center gap-0.5 opacity-70">
              <kbd className="px-1 py-0.5 text-[9px] font-semibold text-gray-500 bg-white border border-gray-200 rounded">⌘</kbd>
              <kbd className="px-1 py-0.5 text-[9px] font-semibold text-gray-500 bg-white border border-gray-200 rounded">K</kbd>
            </div>
          </button>

          {/* Mobile search */}
          <button onClick={openSearch} className="md:hidden p-2.5 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
            <Search size={17} />
          </button>

          {/* ─ Separator ─ */}
          <div className="w-px h-[22px] bg-gray-200 mx-2" />

          {/* Messages */}
          <button className="relative flex items-center justify-center w-9 h-9 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
            <MessageSquare size={18} strokeWidth={2} />
            <span className="absolute top-1.5 right-1.5 w-[5px] h-[5px] bg-blue-500 rounded-full" />
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(v => !v)}
              className="relative flex items-center justify-center w-9 h-9 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
            >
              <Bell size={18} strokeWidth={2} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60" />
                  <span className="relative inline-flex h-4 w-4 rounded-full bg-red-500 items-center justify-center text-white text-[8px] font-bold">
                    {unreadCount}
                  </span>
                </span>
              )}
            </button>

            {/* Notification dropdown */}
            {showNotifs && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifs(false)} />
                <div className="absolute right-0 top-[calc(100%+8px)] w-[340px] bg-white border border-gray-100 rounded-2xl shadow-2xl shadow-black/10 z-50 overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
                    <div>
                      <p className="text-sm font-bold text-gray-900">Notifications</p>
                      <p className="text-[10px] font-medium text-gray-400 mt-0.5">{unreadCount} unread</p>
                    </div>
                    <button className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition-colors px-2 py-1 rounded-lg hover:bg-blue-50">
                      Mark all read
                    </button>
                  </div>
                  {/* Items */}
                  <div>
                    {NOTIFICATIONS.map(n => (
                      <div
                        key={n.id}
                        className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-50 last:border-0 ${n.unread ? 'bg-blue-50/40' : ''}`}
                      >
                        <span className="text-xl leading-none mt-0.5 shrink-0">{n.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className={`text-[12px] leading-snug ${n.unread ? 'font-semibold text-gray-900' : 'font-medium text-gray-600'}`}>
                            {n.title}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5 truncate">{n.sub}</p>
                          <p className="text-[10px] text-gray-300 font-medium mt-1">{n.time}</p>
                        </div>
                        {n.unread && <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 shrink-0" />}
                      </div>
                    ))}
                  </div>
                  {/* Footer */}
                  <div className="px-4 py-2.5 bg-gray-50/50">
                    <button className="w-full text-[12px] font-semibold text-blue-600 hover:text-blue-700 transition-colors py-1">
                      View all notifications →
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Settings */}
          <button className="flex items-center justify-center w-9 h-9 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all">
            <Settings size={18} strokeWidth={2} />
          </button>

          {/* ─ Separator ─ */}
          <div className="w-px h-[22px] bg-gray-200 mx-2" />

          {/* Profile pill */}
          <button
            onClick={() => setShowLogout(true)}
            className="flex items-center gap-3 h-10 pl-2 pr-3.5 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all group"
          >
            <div className="relative shrink-0">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=AdminQubra"
                alt="Admin"
                className="w-[34px] h-[34px] rounded-lg border border-gray-200 bg-gradient-to-br from-blue-50 to-violet-50"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full" />
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-[13px] font-bold text-gray-900">Administrator</p>
              <p className="text-[11px] font-medium text-gray-400">Super Admin</p>
            </div>
            <LogOut size={12} strokeWidth={2.5} className="text-gray-300 group-hover:text-red-400 transition-colors ml-0.5" />
          </button>
        </div>
      </nav>


      {/* ════════════════════════════════════════
          SEARCH MODAL
      ════════════════════════════════════════ */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-start justify-center pt-[14vh] bg-black/30 backdrop-blur-[2px]"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-[520px] bg-white rounded-2xl shadow-2xl shadow-black/20 border border-gray-100 overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Input row */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
              <Search size={16} className="text-blue-500 shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={searchValue}
                onChange={e => setSearchValue(e.target.value)}
                placeholder="Search pages, users, tests, payments…"
                className="flex-1 text-sm font-medium text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent"
              />
              {searchValue && (
                <button onClick={() => setSearchValue('')} className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all">
                  <X size={14} />
                </button>
              )}
              <kbd className="px-2 py-1 text-[9px] font-bold text-gray-400 bg-gray-100 border border-gray-200 rounded-lg shrink-0">
                ESC
              </kbd>
            </div>

            {/* Quick nav grid */}
            <div className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <LayoutGrid size={11} className="text-gray-400" />
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Quick Navigation</p>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {QUICK_LINKS.map(item => (
                  <button
                    key={item.tab}
                    onClick={() => navigate(item.tab)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-blue-50 hover:text-blue-700 text-gray-700 transition-all text-[13px] font-medium text-left group"
                  >
                    <span className="text-base leading-none">{item.emoji}</span>
                    <span className="group-hover:translate-x-0.5 transition-transform">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50/60 border-t border-gray-100">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-[10px] font-medium text-gray-400">
                  <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[9px] font-bold shadow-sm">↵</kbd>
                  to select
                </span>
                <span className="flex items-center gap-1 text-[10px] font-medium text-gray-400">
                  <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[9px] font-bold shadow-sm">ESC</kbd>
                  to close
                </span>
              </div>
              <span className="flex items-center gap-1 text-[10px] font-medium text-gray-400">
                <Sparkles size={9} className="text-blue-400" />
                Qubra Search
              </span>
            </div>
          </div>
        </div>
      )}

      <LogoutDialog
        isOpen={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={async () => {
          try { await fetch('/api/auth/logout', { method: 'POST' }); }
          finally { router.push('/login'); }
        }}
      />
    </>
  );
}
