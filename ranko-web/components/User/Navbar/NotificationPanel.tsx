import React, { useState, useEffect } from 'react';
import { Bell, Check, Clock, AlertTriangle, CheckCircle, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/notifications/user');
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data.notifications);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case 'info': return <Info className="w-5 h-5 text-blue-500" />;
      default: return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] md:hidden"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-16 right-4 md:right-8 w-[90vw] md:w-[400px] bg-white rounded-3xl shadow-2xl border border-gray-100 z-[101] overflow-hidden flex flex-col max-h-[80vh]"
          >
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
                  <Bell size={18} />
                </div>
                <h3 className="font-bold text-gray-900">Notifications</h3>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={markAllAsRead}
                  className="text-[10px] font-black text-gray-400 hover:text-blue-600 uppercase tracking-widest transition-colors"
                >
                  Mark all read
                </button>
                <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-100 md:hidden">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="w-8 h-8 border-4 border-gray-100 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-sm font-bold text-gray-400">Loading notifications...</p>
                </div>
              ) : notifications.length > 0 ? (
                <div className="space-y-1">
                  {notifications.map(notif => (
                    <div 
                      key={notif.id} 
                      className={`p-4 rounded-2xl flex gap-4 transition-colors ${
                        notif.isRead ? 'opacity-70 hover:bg-gray-50' : 'bg-blue-50/30 hover:bg-blue-50'
                      }`}
                      onClick={() => !notif.isRead && markAsRead(notif.id)}
                    >
                      <div className="shrink-0 mt-1">
                        {getIcon(notif.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className={`text-sm font-bold truncate pr-2 ${notif.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
                            {notif.title}
                          </h4>
                          {!notif.isRead && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />}
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed mb-2 line-clamp-2">
                          {notif.message}
                        </p>
                        <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                          <Clock size={12} /> {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check size={24} />
                  </div>
                  <p className="font-bold text-gray-900 mb-1">You're all caught up!</p>
                  <p className="text-xs text-gray-500">No new notifications right now.</p>
                </div>
              )}
            </div>
            
            <div className="p-3 border-t border-gray-100 bg-gray-50 text-center">
               <button className="text-[11px] font-bold text-blue-600 hover:text-blue-700 uppercase tracking-widest">
                 View All History
               </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
