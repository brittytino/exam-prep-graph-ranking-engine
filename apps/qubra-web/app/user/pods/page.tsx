import React from 'react';

export default function StudyPodsPage() {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Study Pods</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors">
            Join via Code
          </button>
          <button className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors">
            Create Pod
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 p-6 rounded-xl border border-indigo-500/30 cursor-pointer hover:border-indigo-400/50 transition-colors">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-xl font-bold text-white">Group 4 Achievers 🎯</h2>
            <span className="bg-black/30 px-2 py-1 rounded text-xs text-white/80">8/10 Members</span>
          </div>
          <p className="text-indigo-200/60 text-sm mb-6">Targeting TNPSC Group 4 2026</p>
          
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white/80">Recent Activity</h3>
            <div className="flex items-center gap-3 text-sm">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">S</div>
              <p className="text-white/60"><span className="text-white font-medium">Sathish</span> completed a Flash Challenge</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
