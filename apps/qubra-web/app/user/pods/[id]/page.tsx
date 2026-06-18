"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Trophy, Flame, User, CheckCircle2, MessageSquare } from "lucide-react";

export default function PodDetailsPage() {
  const params = useParams();
  const podId = params.id as string;
  const [feed, setFeed] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await fetch(`/api/pods/${podId}`);
        const data = await res.json();
        if (res.ok) {
          setFeed(data.feed);
          setMembers(data.members);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [podId]);

  if (loading) {
    return <div className="p-6 text-white/50">Loading pod...</div>;
  }

  const renderActivityIcon = (type: string) => {
    switch (type) {
      case "FLASH_COMPLETED": return <MessageSquare size={16} className="text-blue-400" />;
      case "FLASH_PERFECT": return <Trophy size={16} className="text-yellow-400" />;
      case "TEST_DONE": return <CheckCircle2 size={16} className="text-green-400" />;
      case "STREAK_MILESTONE": return <Flame size={16} className="text-orange-500" />;
      default: return <User size={16} className="text-white/50" />;
    }
  };

  const renderActivityText = (act: any) => {
    const name = act.user.fullName || "A member";
    switch (act.type) {
      case "FLASH_COMPLETED": return <><span className="text-white font-medium">{name}</span> completed a Flash Challenge.</>;
      case "FLASH_PERFECT": return <><span className="text-white font-medium">{name}</span> got a PERFECT score in Flash Challenge!</>;
      case "TEST_DONE": return <><span className="text-white font-medium">{name}</span> finished a Mock Test ({act.data?.score} marks).</>;
      case "STREAK_MILESTONE": return <><span className="text-white font-medium">{name}</span> hit a {act.data?.streak} day streak! 🔥</>;
      case "JOINED": return <><span className="text-white font-medium">{name}</span> joined the pod.</>;
      default: return <>{name} did something awesome.</>;
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto flex gap-8">
      {/* Left: Feed */}
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-white mb-6">Activity Feed</h1>
        
        {feed.length === 0 ? (
          <div className="p-8 text-center bg-white/5 rounded-2xl border border-white/10 text-white/50">
            No activity yet. Complete challenges to show up here!
          </div>
        ) : (
          <div className="space-y-4">
            {feed.map((act) => (
              <div key={act.id} className="flex gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                <div className="w-10 h-10 rounded-full bg-black/50 border border-white/10 flex items-center justify-center shrink-0">
                  {renderActivityIcon(act.type)}
                </div>
                <div>
                  <p className="text-white/80">{renderActivityText(act)}</p>
                  <p className="text-xs text-white/40 mt-1">
                    {new Date(act.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Members Sidebar */}
      <div className="w-80 shrink-0 space-y-6">
        <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center justify-between">
            Members
            <span className="text-xs font-normal text-white/50 bg-black/50 px-2 py-1 rounded-full">{members.length}</span>
          </h2>
          <div className="space-y-3">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-xs font-bold text-white">
                    {m.user.fullName ? m.user.fullName[0].toUpperCase() : "?"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{m.user.fullName || "User"}</p>
                    <p className="text-xs text-white/40 capitalize">{m.role.toLowerCase()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
