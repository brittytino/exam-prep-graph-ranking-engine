import React from "react";
import { Trophy, Star, Target, Sparkles, Award } from "lucide-react";

export interface ShareCardProps {
  userName: string;
  testName: string;
  score: number;
  maxScore: number;
  rank: number;
  totalParticipants: number;
  avatar?: string;
  isMockTest?: boolean;
}

export function VetriVeeranShareCard({
  userName = "Vetri Veeran",
  testName = "TNPSC Group 4 Mock 1",
  score = 168,
  maxScore = 200,
  rank = 12,
  totalParticipants = 4500,
  avatar,
  isMockTest = true
}: ShareCardProps) {
  const percentage = Math.round((score / maxScore) * 100);
  const isTop1Percent = rank <= totalParticipants * 0.01;

  return (
    <div className="relative w-[400px] bg-gradient-to-br from-indigo-900 via-purple-900 to-black rounded-3xl p-8 text-white shadow-2xl overflow-hidden font-sans border border-indigo-500/30">
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 p-8 opacity-20 transform translate-x-4 -translate-y-4">
        <Trophy size={160} className="text-yellow-500" />
      </div>
      <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-rose-500 rounded-full flex items-center justify-center font-bold text-xl border-2 border-white/20 shadow-lg">
            {avatar ? <img src={avatar} className="w-full h-full rounded-full" alt="avatar" /> : userName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-black text-lg leading-tight tracking-wide">{userName}</h3>
            <p className="text-indigo-300 text-xs font-bold uppercase tracking-widest">Qubra Scholar</p>
          </div>
        </div>
        <div className="bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1">
          <Sparkles size={14} className="text-yellow-400" />
          <span className="text-xs font-bold text-yellow-100">Verified</span>
        </div>
      </div>

      {/* Test Name */}
      <div className="relative z-10 mb-6">
        <div className="flex items-center gap-2 mb-2">
          {isMockTest ? (
            <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-black uppercase px-2 py-0.5 rounded-sm tracking-widest">State Mock</span>
          ) : (
            <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-black uppercase px-2 py-0.5 rounded-sm tracking-widest">Practice</span>
          )}
        </div>
        <h2 className="text-2xl font-black bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent leading-tight">
          {testName}
        </h2>
      </div>

      {/* Main Stats Card */}
      <div className="relative z-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 mb-6 shadow-xl">
        <div className="flex justify-between items-end mb-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-1">Total Score</p>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-white">{score}</span>
              <span className="text-indigo-300 font-bold text-sm">/{maxScore}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-1">Accuracy</p>
            <span className="text-2xl font-black text-emerald-400">{percentage}%</span>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <div>
            <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-1">State Rank</p>
            <div className="flex items-center gap-2">
              <Award className="text-yellow-400" size={18} />
              <span className="text-xl font-black text-white">#{rank.toLocaleString()}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest">Out of</p>
            <span className="text-sm font-bold text-indigo-100">{totalParticipants.toLocaleString()} aspirants</span>
          </div>
        </div>
      </div>

      {/* Vetri Veeran Banner */}
      {isTop1Percent && (
        <div className="relative z-10 bg-gradient-to-r from-yellow-500/20 via-orange-500/20 to-rose-500/20 border border-yellow-500/30 rounded-xl p-3 flex items-center justify-center gap-2 mb-6 shadow-[0_0_15px_rgba(234,179,8,0.2)]">
          <Star className="text-yellow-400 fill-yellow-400" size={16} />
          <span className="text-yellow-100 font-black text-sm tracking-widest uppercase">Top 1% Achiever</span>
          <Star className="text-yellow-400 fill-yellow-400" size={16} />
        </div>
      )}

      {/* Footer Branding */}
      <div className="relative z-10 flex justify-between items-center mt-8">
        <div className="flex items-center gap-2">
          <Target className="text-indigo-400" size={20} />
          <span className="font-black text-lg tracking-wider text-white">Qubra</span>
        </div>
        <p className="text-[10px] text-indigo-300/60 font-bold tracking-widest uppercase">Verified Result</p>
      </div>
    </div>
  );
}
