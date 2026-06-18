"use client";

import React from "react";
import { MapPin, Target, TrendingUp, AlertTriangle } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell
} from "recharts";

const districtData = [
  { name: "Chennai", cutoff: 168 },
  { name: "Madurai", cutoff: 162 },
  { name: "Coimbatore", cutoff: 165 },
  { name: "Trichy", cutoff: 160 },
  { name: "Salem", cutoff: 158 },
];

export function DistrictIntelligence({ currentScore = 145 }: { currentScore?: number }) {
  const targetDistrict = "Chennai";
  const targetCutoff = districtData.find(d => d.name === targetDistrict)?.cutoff || 160;
  const gap = targetCutoff - currentScore;
  const probability = Math.max(10, Math.min(95, Math.round((currentScore / targetCutoff) * 100) - 5));

  return (
    <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-sm mt-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <MapPin className="text-blue-600" />
          <h3 className="font-black text-[#0F172A] text-lg">District Intelligence</h3>
        </div>
        <select className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-xs font-bold text-gray-600 outline-none">
          {districtData.map(d => <option key={d.name}>{d.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100">
          <p className="text-xs font-bold text-gray-500 uppercase mb-1">Your Est. Score</p>
          <div className="text-3xl font-black text-blue-600">{currentScore}</div>
        </div>
        <div className="bg-rose-50/50 p-5 rounded-2xl border border-rose-100">
          <p className="text-xs font-bold text-gray-500 uppercase mb-1">Target Cutoff ({targetDistrict})</p>
          <div className="text-3xl font-black text-rose-600">{targetCutoff}</div>
        </div>
        <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100 relative overflow-hidden">
          <p className="text-xs font-bold text-gray-500 uppercase mb-1">Clearing Probability</p>
          <div className="text-3xl font-black text-emerald-600">{probability}%</div>
          <TrendingUp className="absolute bottom-4 right-4 text-emerald-200" size={40} />
        </div>
      </div>

      {gap > 0 && (
        <div className="flex items-start gap-3 bg-orange-50 text-orange-800 p-4 rounded-xl border border-orange-200 mb-8 text-sm">
          <AlertTriangle className="shrink-0 text-orange-500 mt-0.5" size={18} />
          <div>
            <span className="font-bold">You are {gap} marks away from the safe zone.</span> Focus on your weak topics (History and Polity) to bridge this gap before the exam.
          </div>
        </div>
      )}

      <div>
        <h4 className="font-bold text-sm text-gray-700 mb-4">Cutoff Trends by District</h4>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={districtData} margin={{ top: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} dy={10} />
              <YAxis domain={[140, 180]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
              <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              <ReferenceLine y={currentScore} stroke="#2563EB" strokeDasharray="3 3" label={{ position: 'top', value: 'Your Score', fill: '#2563EB', fontSize: 10, fontWeight: 'bold' }} />
              <Bar dataKey="cutoff" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={32}>
                {districtData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.name === targetDistrict ? '#F43F5E' : '#CBD5E1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
