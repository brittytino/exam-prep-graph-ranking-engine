import React from 'react';

export default function FlashChallengePage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-8">
      <h1 className="text-3xl font-bold mb-6 text-orange-400">Daily Flash Challenge</h1>
      <div className="max-w-3xl mx-auto bg-white/5 p-8 rounded-xl border border-white/10">
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-white/10">
          <span className="text-white/60">Question 1 of 10</span>
          <span className="text-orange-400 font-mono text-xl">04:59</span>
        </div>
        
        <h2 className="text-xl mb-6">What is the capital of Tamil Nadu?</h2>
        
        <div className="flex flex-col gap-4">
          <button className="p-4 bg-white/5 hover:bg-white/10 text-left rounded-lg transition-colors border border-white/10 hover:border-orange-400/50">A) Chennai</button>
          <button className="p-4 bg-white/5 hover:bg-white/10 text-left rounded-lg transition-colors border border-white/10 hover:border-orange-400/50">B) Madurai</button>
          <button className="p-4 bg-white/5 hover:bg-white/10 text-left rounded-lg transition-colors border border-white/10 hover:border-orange-400/50">C) Coimbatore</button>
          <button className="p-4 bg-white/5 hover:bg-white/10 text-left rounded-lg transition-colors border border-white/10 hover:border-orange-400/50">D) Trichy</button>
        </div>
      </div>
    </div>
  );
}
