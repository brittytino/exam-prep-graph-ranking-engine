'use client';

import React from 'react';
import { LogOut, X, Shield } from 'lucide-react';

interface LogoutDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function LogoutDialog({ isOpen, onClose, onConfirm }: LogoutDialogProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9998]"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="fixed inset-0 flex items-center justify-center z-[9999] p-4">
        <div className="bg-white rounded-[32px] shadow-[0_25px_70px_rgba(0,0,0,0.2)] w-full max-w-[720px] overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-300">
          
          <div className="relative flex flex-col md:flex-row min-h-[420px]">
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors z-20"
            >
              <X size={18} />
            </button>

            {/* Left Section: Branding & Image */}
            <div className="w-full md:w-[45%] bg-[#EEF2FF] flex items-center justify-center p-6 overflow-hidden relative border-b md:border-b-0 md:border-r border-slate-100">
               <img 
                src="/assets/logout_cup.png" 
                alt="Taking a break?" 
                className="max-w-full max-h-full object-contain drop-shadow-lg"
               />
            </div>

            {/* Right Section: Actions */}
            <div className="flex-1 p-8 md:p-10 flex flex-col justify-center bg-white text-center">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-600">
                  <LogOut size={28} />
                </div>
              </div>
              
              <h2 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">
                Log out of <span className="text-blue-600">Ranko?</span>
              </h2>
              
              <p className="text-slate-500 text-[14px] font-medium leading-relaxed mb-8 max-w-[260px] mx-auto">
                You will be logged out from this session and need to sign in again to continue.
              </p>

              {/* Progress Safe Info */}
              <div className="bg-slate-50 rounded-2xl p-4 flex items-start gap-3.5 mb-8 text-left border border-slate-100">
                 <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-blue-600 shadow-sm border border-slate-100 shrink-0">
                    <Shield size={18} />
                 </div>
                 <div>
                    <h4 className="font-bold text-slate-900 text-[13px] mb-0.5">Your progress is safe</h4>
                    <p className="text-slate-500 text-[11px] font-medium leading-normal">
                       All your data and progress are securely saved.
                    </p>
                 </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 px-6 py-3.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={onConfirm}
                  className="flex-1 px-6 py-3.5 rounded-xl bg-[#EF4444] text-white font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-all text-xs flex items-center justify-center gap-2"
                >
                  Yes, Logout
                  <LogOut size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}



