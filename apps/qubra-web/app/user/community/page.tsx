"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { MessageCircle, Brain, ArrowRight } from "lucide-react";

export default function CommunityForumPage() {
  const [doubts, setDoubts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPost, setShowPost] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const fetchDoubts = async () => {
    try {
      const res = await fetch("/api/community/doubts");
      const data = await res.json();
      if (res.ok) setDoubts(data.posts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoubts();
  }, []);

  const handlePost = async () => {
    if (!title || !body) return alert("Fill all fields");
    setLoading(true);
    const res = await fetch("/api/community/doubts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body }),
    });
    if (res.ok) {
      setShowPost(false);
      setTitle("");
      setBody("");
      fetchDoubts();
    } else {
      alert("Failed to post doubt");
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Community Doubts</h1>
          <p className="text-white/60">Ask your doubts and get instant AI answers, verified by the community.</p>
        </div>
        <button
          onClick={() => setShowPost(!showPost)}
          className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-medium transition-all"
        >
          {showPost ? "Cancel" : "Ask a Doubt"}
        </button>
      </div>

      {showPost && (
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl mb-8">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What is your doubt? (Keep it short)"
            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white mb-4 focus:border-indigo-500 outline-none"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Explain your doubt in detail..."
            className="w-full h-32 bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white mb-4 focus:border-indigo-500 outline-none resize-none"
          />
          <div className="flex justify-end">
            <button
              onClick={handlePost}
              disabled={loading}
              className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg disabled:opacity-50"
            >
              Post Doubt & Get AI Answer
            </button>
          </div>
        </div>
      )}

      {loading && !showPost ? (
        <div className="text-white/50">Loading doubts...</div>
      ) : (
        <div className="space-y-4">
          {doubts.map((doubt) => (
            <Link key={doubt.id} href={`/user/community/${doubt.id}`}>
              <div className="group bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 p-5 rounded-2xl hover:border-indigo-500/50 transition-colors flex gap-4 cursor-pointer">
                <div className="shrink-0">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-xl font-bold text-white/80">
                    {doubt.user.fullName?.[0] || "?"}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors">
                      {doubt.title}
                    </h2>
                    {doubt.status === "RESOLVED" && (
                      <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                        Resolved
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white/50 line-clamp-2 mb-3">{doubt.body}</p>
                  <div className="flex items-center gap-4 text-xs font-medium text-white/40">
                    <span className="flex items-center gap-1.5">
                      <MessageCircle size={14} /> {doubt._count?.answers || 0} Answers
                    </span>
                    {doubt.aiAnswer && (
                      <span className="flex items-center gap-1.5 text-indigo-400/80">
                        <Brain size={14} /> AI Replied
                      </span>
                    )}
                    <span>• {new Date(doubt.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="text-indigo-400" />
                </div>
              </div>
            </Link>
          ))}
          {doubts.length === 0 && !showPost && (
            <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/10 border-dashed">
              <MessageCircle className="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p className="text-white/60">No doubts posted yet. Be the first!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
