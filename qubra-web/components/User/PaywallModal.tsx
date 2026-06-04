import React from 'react';
import { Lock, Zap, CheckCircle } from 'lucide-react';
import Link from 'next/link';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentsCount?: number;
}

export function PaywallModal({ isOpen, onClose, studentsCount = 2847 }: PaywallModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300">
        
        {/* Header graphic */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
            <button 
              onClick={onClose}
              className="text-white/60 hover:text-white transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          
          <div className="w-16 h-16 bg-white/10 rounded-2xl mx-auto flex items-center justify-center mb-4 backdrop-blur-md border border-white/20">
            <Lock className="text-white w-8 h-8" />
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-2">Unlock Premium Tests</h2>
          <p className="text-blue-100 text-sm">Get full access to all mock tests, PYQs, and detailed analytics.</p>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="flex items-center justify-center gap-2 mb-6 bg-blue-50 py-2 rounded-xl text-blue-700 text-sm font-bold border border-blue-100">
            <Zap className="w-4 h-4" fill="currentColor" />
            <span>Attempted by {studentsCount.toLocaleString()} Students</span>
          </div>

          <div className="space-y-4 mb-8">
            {[
              "Unlimited Full-Length Mock Tests",
              "Detailed Performance Analytics",
              "10+ Years of PYQs with Solutions",
              "Priority Support"
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle className="text-emerald-500 w-5 h-5 flex-shrink-0" />
                <span className="text-gray-700 font-medium text-sm">{feature}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <Link 
              href="/user/payments" 
              className="block w-full py-4 text-center bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5"
            >
              Upgrade to Premium
            </Link>
            <button 
              onClick={onClose}
              className="w-full py-4 text-center text-gray-500 hover:text-gray-700 font-bold text-sm transition-colors"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
