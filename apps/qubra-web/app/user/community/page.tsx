import React from 'react';

export default function CommunityForumPage() {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Doubt Forum</h1>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
          Ask a Doubt
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <button className="px-4 py-2 bg-white/10 rounded-full text-sm">All</button>
        <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm text-white/60">Unanswered</button>
        <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm text-white/60">My Doubts</button>
      </div>

      <div className="flex flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white/5 p-6 rounded-xl border border-white/10 hover:border-white/20 transition-colors cursor-pointer">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-lg text-white">How to calculate compound interest easily?</h3>
              <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs">Answered by AI</span>
            </div>
            <p className="text-white/60 text-sm mb-4">I always get stuck on the formulas for compound interest when the frequency is half-yearly...</p>
            <div className="flex gap-4 text-sm text-white/40">
              <span>👤 User123</span>
              <span>💬 3 answers</span>
              <span>🏷️ Aptitude</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
