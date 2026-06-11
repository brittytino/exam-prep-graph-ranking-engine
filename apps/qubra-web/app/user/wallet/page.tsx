import React from 'react';

export default function WalletPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">My Wallet</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-orange-500 to-red-600 p-6 rounded-2xl text-white shadow-lg">
          <h2 className="text-white/80 mb-2">Qubit Balance</h2>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold">1,450</span>
            <span className="text-white/80 pb-1">💎</span>
          </div>
          <p className="mt-4 text-sm bg-white/20 p-2 rounded inline-block">Earn more by completing tests!</p>
        </div>

        <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
          <h2 className="text-white/60 mb-2">INR Balance</h2>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold text-white">₹500.00</span>
          </div>
          <button className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors">
            + Add Funds
          </button>
        </div>
      </div>

      <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
      <div className="bg-white/5 rounded-xl border border-white/10 divide-y divide-white/5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-4 flex justify-between items-center">
            <div>
              <p className="font-medium text-white">Daily Login Bonus</p>
              <p className="text-sm text-white/50">Today at 9:00 AM</p>
            </div>
            <span className="text-green-400 font-bold">+5 💎</span>
          </div>
        ))}
      </div>
    </div>
  );
}
