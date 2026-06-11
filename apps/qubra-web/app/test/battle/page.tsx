import React from 'react';

export default function BattleRoomPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-8">
      <h1 className="text-3xl font-bold mb-6">Live Battle Room</h1>
      <div className="flex gap-8">
        <div className="flex-1 bg-white/5 p-8 rounded-xl border border-white/10">
          <h2 className="text-xl text-orange-400 mb-4">Question 1/15</h2>
          <p className="text-lg mb-6">Which fundamental right was removed from the Constitution by the 44th Amendment?</p>
          <div className="flex flex-col gap-4">
            <button className="p-4 bg-white/5 hover:bg-white/10 text-left rounded-lg transition-colors border border-white/10">A) Right to Equality</button>
            <button className="p-4 bg-white/5 hover:bg-white/10 text-left rounded-lg transition-colors border border-white/10">B) Right to Property</button>
            <button className="p-4 bg-white/5 hover:bg-white/10 text-left rounded-lg transition-colors border border-white/10">C) Right to Freedom</button>
            <button className="p-4 bg-white/5 hover:bg-white/10 text-left rounded-lg transition-colors border border-white/10">D) Right against Exploitation</button>
          </div>
        </div>
        <div className="w-80 flex flex-col gap-6">
          <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
            <h3 className="text-sm text-white/50 mb-2">You</h3>
            <p className="text-4xl font-bold text-blue-400">0</p>
          </div>
          <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
            <h3 className="text-sm text-white/50 mb-2">Opponent</h3>
            <p className="text-4xl font-bold text-red-400">0</p>
          </div>
        </div>
      </div>
    </div>
  );
}
