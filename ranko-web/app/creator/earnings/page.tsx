'use client';

import React, { useState } from 'react';
import { Wallet, Download, IndianRupee, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCreatorAnalytics } from '@/features/creator/useCreatorAnalytics';
import { creatorApi } from '@/lib/api/creator';
import { logger } from '@/lib/logger';

export default function CreatorEarningsScreen() {
  const { data, isLoading, refetch } = useCreatorAnalytics();
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const pendingBalance = data?.pendingBalancePaise ? data.pendingBalancePaise / 100 : 0;
  const recentEarnings = data?.recentEarnings || [];

  const handleWithdrawal = async () => {
    const amount = Number(withdrawalAmount);
    if (!amount || amount < 500) {
      logger.warn("Minimum withdrawal is ₹500");
      return;
    }
    if (amount > pendingBalance) {
      logger.warn("Insufficient balance");
      return;
    }

    try {
      setIsWithdrawing(true);
      await creatorApi.requestWithdrawal(amount * 100);
      logger.info("Withdrawal requested successfully!");
      setWithdrawalAmount('');
      refetch();
    } catch (e: unknown) {
      logger.error({ err: e }, "Withdrawal failed");
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Wallet Balance Card */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-8 text-white flex justify-between items-center shadow-lg shadow-emerald-500/20 relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-emerald-100 text-[11px] font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
            <Wallet size={16} /> Available Balance
          </p>
          <h2 className="text-4xl font-black mb-1">₹{pendingBalance.toFixed(2)}</h2>
          <p className="text-emerald-100 text-xs font-medium">Ready for withdrawal to your bank account.</p>
        </div>
        <div className="relative z-10 w-72 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
          <label className="text-[10px] font-bold text-emerald-100 uppercase tracking-widest block mb-2">Request Withdrawal</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-200">₹</span>
              <input 
                type="number"
                value={withdrawalAmount}
                onChange={(e) => setWithdrawalAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-white/10 border border-emerald-400/30 rounded-xl py-2 pl-8 pr-3 text-white placeholder:text-emerald-300 focus:outline-none focus:border-white transition-colors"
              />
            </div>
            <button 
              onClick={handleWithdrawal}
              disabled={isWithdrawing || pendingBalance < 500}
              className="bg-white text-emerald-700 font-bold px-4 rounded-xl text-sm hover:bg-emerald-50 transition-colors disabled:opacity-50"
            >
              Withdraw
            </button>
          </div>
          <p className="text-[9px] text-emerald-200 mt-2 font-medium">Minimum withdrawal: ₹500</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col h-[500px]">
          <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-6">Earnings Ledger</h3>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {isLoading ? (
              <p className="text-gray-500 text-sm">Loading ledger...</p>
            ) : recentEarnings.length === 0 ? (
              <p className="text-gray-500 text-sm italic">No earnings recorded yet.</p>
            ) : (
              recentEarnings.map((earning: any, i: number) => (
                <div key={i} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <IndianRupee size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">{earning.materialTitle || 'Sale'}</h4>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{new Date(earning.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-emerald-600">+₹{(earning.amountPaise / 100).toFixed(2)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Withdrawal History */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col h-[500px]">
          <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-6">Withdrawal History</h3>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {isLoading ? (
              <p className="text-gray-500 text-sm">Loading history...</p>
            ) : data?.withdrawals?.length === 0 ? (
              <p className="text-gray-500 text-sm italic">No withdrawals requested yet.</p>
            ) : (
              data?.withdrawals?.map((w: any, i: number) => (
                <div key={i} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      w.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                      w.status === 'failed' || w.status === 'rejected' ? 'bg-red-50 text-red-600' :
                      'bg-amber-50 text-amber-600'
                    }`}>
                      {w.status === 'completed' ? <CheckCircle2 size={16} /> :
                       w.status === 'failed' || w.status === 'rejected' ? <AlertCircle size={16} /> :
                       <Clock size={16} />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 capitalize">{w.status}</h4>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{new Date(w.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-gray-900">₹{(w.amountPaise / 100).toFixed(2)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
