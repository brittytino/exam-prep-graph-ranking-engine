"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Users, Plus, Hash } from "lucide-react";

export default function StudyPodsPage() {
  const [pods, setPods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [podName, setPodName] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  const fetchPods = async () => {
    try {
      const res = await fetch("/api/pods");
      const data = await res.json();
      if (res.ok) {
        setPods(data.pods);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPods();
  }, []);

  const handleCreate = async () => {
    const res = await fetch("/api/pods", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: podName }),
    });
    if (res.ok) {
      setShowCreate(false);
      setPodName("");
      fetchPods();
    } else {
      alert("Failed to create pod");
    }
  };

  const handleJoin = async () => {
    const res = await fetch("/api/pods/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inviteCode }),
    });
    if (res.ok) {
      setShowJoin(false);
      setInviteCode("");
      fetchPods();
    } else {
      alert("Failed to join pod or invalid code");
    }
  };

  if (loading) {
    return <div className="p-6 text-white/50">Loading pods...</div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Study Pods</h1>
          <p className="text-white/60">Collaborate, share progress, and prepare together.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowJoin(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all font-medium border border-white/10"
          >
            <Hash size={18} /> Join via Code
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all font-medium shadow-[0_0_20px_rgba(249,115,22,0.3)]"
          >
            <Plus size={18} /> Create Pod
          </button>
        </div>
      </div>

      {showCreate && (
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl mb-6 flex gap-4 items-end">
          <div className="flex-1">
            <label className="text-xs text-white/60 mb-1 block">New Pod Name</label>
            <input
              autoFocus
              value={podName}
              onChange={(e) => setPodName(e.target.value)}
              placeholder="e.g. Group 4 Achievers"
              className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-orange-500"
            />
          </div>
          <button onClick={handleCreate} className="px-6 py-2 bg-white text-black font-semibold rounded-lg hover:bg-gray-200">
            Create
          </button>
          <button onClick={() => setShowCreate(false)} className="px-6 py-2 bg-white/10 text-white rounded-lg">
            Cancel
          </button>
        </div>
      )}

      {showJoin && (
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl mb-6 flex gap-4 items-end">
          <div className="flex-1">
            <label className="text-xs text-white/60 mb-1 block">Invite Code</label>
            <input
              autoFocus
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Enter code..."
              className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-orange-500"
            />
          </div>
          <button onClick={handleJoin} className="px-6 py-2 bg-white text-black font-semibold rounded-lg hover:bg-gray-200">
            Join
          </button>
          <button onClick={() => setShowJoin(false)} className="px-6 py-2 bg-white/10 text-white rounded-lg">
            Cancel
          </button>
        </div>
      )}

      {pods.length === 0 ? (
        <div className="text-center py-20 bg-white/5 border border-white/10 rounded-2xl border-dashed">
          <Users className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <h3 className="text-xl text-white font-medium mb-2">No Study Pods yet</h3>
          <p className="text-white/50 max-w-md mx-auto">Create a pod to study with friends or join an existing one using an invite code.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pods.map((pod) => (
            <Link key={pod.id} href={`/user/pods/${pod.id}`}>
              <div className="group bg-gradient-to-br from-white/5 to-white/[0.02] p-6 rounded-2xl border border-white/10 hover:border-orange-500/50 hover:bg-white/10 transition-all cursor-pointer">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">
                    {pod.name}
                  </h2>
                  <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-full text-xs text-white/80 border border-white/5">
                    <Users size={12} className="text-orange-400" />
                    <span>{pod._count?.members || 1}/{pod.maxMembers}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-8 text-sm border-t border-white/5 pt-4">
                  <p className="text-white/40 font-mono text-xs">Code: {pod.inviteCode}</p>
                  <span className="text-orange-400 group-hover:translate-x-1 transition-transform">Enter Pod →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
