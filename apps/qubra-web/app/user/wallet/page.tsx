'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchApi } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

interface QubitLedgerEntry {
  id: string;
  amount: number;
  balance: number;
  type: 'EARN' | 'SPEND' | 'CONVERT' | 'EXPIRE';
  reason: string;
  createdAt: string;
}

interface QubitHistory {
  entries: QubitLedgerEntry[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

// ─── Reason → readable label & icon ──────────────────────────────────────────

const REASON_LABEL: Record<string, { label: string; icon: string }> = {
  DAILY_LOGIN:           { label: 'Daily Login Bonus',       icon: '🌟' },
  FLASH_COMPLETE:        { label: 'Flash Challenge',          icon: '⚡' },
  FLASH_PERFECT:         { label: 'Perfect Flash!',           icon: '🎯' },
  STREAK_BONUS_7D:       { label: '7-Day Streak Bonus',       icon: '🔥' },
  STREAK_BONUS_30D:      { label: '30-Day Streak Bonus',      icon: '💥' },
  TEST_COMPLETE:         { label: 'Test Completed',           icon: '📝' },
  TEST_TOPRANKER:        { label: 'Top Ranker Bonus',         icon: '🏆' },
  BATTLE_WIN:            { label: 'Battle Victory',           icon: '⚔️' },
  BATTLE_PARTICIPATE:    { label: 'Battle Participation',     icon: '🛡️' },
  COMMUNITY_ANSWER:      { label: 'Community Answer',         icon: '💬' },
  REFERRAL_DIRECT:       { label: 'Referral Bonus',           icon: '🎁' },
  INR_CONVERT:           { label: 'INR Conversion',           icon: '💰' },
  MOCK_TEST_PURCHASE:    { label: 'Mock Test Purchase',       icon: '🛒' },
  MATERIAL_PURCHASE:     { label: 'Material Purchase',        icon: '📚' },
  STREAK_SHIELD_PURCHASE:{ label: 'Streak Shield',            icon: '🛡️' },
  DOUBT_SESSION:         { label: 'AI Doubt Session',         icon: '🤖' },
  ADMIN_CREDIT:          { label: 'Admin Credit',             icon: '⭐' },
};

function reasonMeta(reason: string) {
  return REASON_LABEL[reason] ?? { label: reason.replace(/_/g, ' '), icon: '💎' };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function WalletPage() {
  const [qubitBalance, setQubitBalance]   = useState<number | null>(null);
  const [history, setHistory]             = useState<QubitHistory | null>(null);
  const [page, setPage]                   = useState(1);
  const [loading, setLoading]             = useState(true);
  const [convertAmount, setConvertAmount] = useState('');
  const [converting, setConverting]       = useState(false);
  const [convertMsg, setConvertMsg]       = useState('');
  const QUBIT_RATE = 10; // 10 paise = 1 Qubit

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const [bal, hist] = await Promise.all([
        fetchApi('/api/qubits/balance'),
        fetchApi(`/api/qubits/history?page=${p}&limit=15`),
      ]);
      setQubitBalance(bal.qubitBalance);
      setHistory(hist);
      setPage(p);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleConvert = async () => {
    const paise = Math.round(parseFloat(convertAmount) * 100);
    if (!paise || paise < 100) {
      setConvertMsg('Minimum ₹1 required');
      return;
    }
    setConverting(true);
    setConvertMsg('');
    try {
      const res = await fetchApi('/api/qubits/convert', {
        method: 'POST',
        body: JSON.stringify({ amountPaise: paise }),
      });
      setConvertMsg(`✅ +${res.qubitsAdded} 💎 added!`);
      setConvertAmount('');
      load();
    } catch (e: any) {
      setConvertMsg(`❌ ${e.message}`);
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">💎 Qubit Wallet</h1>

      {/* ── Balance Cards ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        {/* Qubit Balance */}
        <div className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 p-6 rounded-2xl text-white shadow-xl">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
          <p className="text-white/80 text-sm font-medium mb-1">Qubit Balance</p>
          {loading ? (
            <div className="h-10 w-32 bg-white/20 rounded-lg animate-pulse" />
          ) : (
            <div className="flex items-end gap-2">
              <span className="text-4xl font-bold">{(qubitBalance ?? 0).toLocaleString()}</span>
              <span className="text-2xl pb-1">💎</span>
            </div>
          )}
          <p className="mt-3 text-xs text-white/70">10 paise = 1 Qubit</p>
        </div>

        {/* Convert Panel */}
        <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm">
          <p className="font-semibold text-gray-700 mb-3">Convert INR → Qubits</p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
              <input
                type="number"
                min="1"
                placeholder="10.00"
                value={convertAmount}
                onChange={(e) => setConvertAmount(e.target.value)}
                className="w-full pl-8 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>
            <button
              onClick={handleConvert}
              disabled={converting}
              className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {converting ? '⏳' : 'Convert'}
            </button>
          </div>
          {convertAmount && !isNaN(parseFloat(convertAmount)) && (
            <p className="mt-2 text-xs text-gray-500">
              You&apos;ll receive ~<strong>{Math.floor(parseFloat(convertAmount) * 100 / QUBIT_RATE)}</strong> 💎
            </p>
          )}
          {convertMsg && (
            <p className="mt-2 text-xs font-medium text-orange-600">{convertMsg}</p>
          )}
        </div>
      </div>

      {/* ── Transaction History ───────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Transaction History</h2>
          {history && (
            <span className="text-xs text-gray-400">{history.pagination.total} total</span>
          )}
        </div>

        {loading ? (
          <div className="divide-y divide-gray-50">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-gray-100" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 w-40 bg-gray-100 rounded" />
                  <div className="h-3 w-24 bg-gray-50 rounded" />
                </div>
                <div className="h-5 w-16 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        ) : !history || history.entries.length === 0 ? (
          <div className="py-12 text-center text-gray-400">
            <p className="text-3xl mb-2">💎</p>
            <p className="text-sm">No transactions yet. Complete a flash challenge to earn Qubits!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {history.entries.map((entry) => {
              const meta = reasonMeta(entry.reason);
              const isEarn = entry.amount > 0;
              return (
                <div key={entry.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-lg flex-shrink-0">
                    {meta.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-sm truncate">{meta.label}</p>
                    <p className="text-xs text-gray-400">
                      Balance: {entry.balance.toLocaleString()} 💎 &nbsp;·&nbsp;
                      {new Date(entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <span className={`font-bold text-sm ${isEarn ? 'text-green-500' : 'text-red-400'}`}>
                    {isEarn ? '+' : ''}{entry.amount} 💎
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {history && history.pagination.pages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <button
              onClick={() => load(page - 1)}
              disabled={page <= 1}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              ← Previous
            </button>
            <span className="text-sm text-gray-400">
              Page {page} of {history.pagination.pages}
            </span>
            <button
              onClick={() => load(page + 1)}
              disabled={page >= history.pagination.pages}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
