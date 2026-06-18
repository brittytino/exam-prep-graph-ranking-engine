"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Brain, User, CheckCircle2, ThumbsUp } from "lucide-react";

export default function DoubtDetailPage() {
  const params = useParams();
  const doubtId = params.id as string;
  const [doubt, setDoubt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [answerBody, setAnswerBody] = useState("");

  const fetchDoubt = async () => {
    try {
      const res = await fetch(`/api/community/doubts/${doubtId}`);
      const data = await res.json();
      if (res.ok) setDoubt(data.doubt);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoubt();
  }, [doubtId]);

  const handleAnswer = async () => {
    if (!answerBody) return;
    const res = await fetch(`/api/community/doubts/${doubtId}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: answerBody }),
    });
    if (res.ok) {
      setAnswerBody("");
      fetchDoubt();
    } else {
      alert("Failed to submit answer");
    }
  };

  if (loading) return <div className="p-6 text-white/50">Loading doubt...</div>;
  if (!doubt) return <div className="p-6 text-white/50">Doubt not found.</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Original Question */}
      <div className="bg-white/5 border border-white/10 p-6 rounded-2xl mb-8">
        <h1 className="text-2xl font-bold text-white mb-4">{doubt.title}</h1>
        <p className="text-white/80 whitespace-pre-wrap leading-relaxed">{doubt.body}</p>
        <div className="flex items-center gap-3 mt-6 pt-4 border-t border-white/10">
          <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-white">
            {doubt.user.fullName?.[0] || "?"}
          </div>
          <div className="text-sm">
            <span className="text-white/80">{doubt.user.fullName || "User"}</span>
            <span className="text-white/40 ml-2">{new Date(doubt.createdAt).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* AI Answer */}
      {doubt.aiAnswer && (
        <div className="bg-indigo-900/20 border border-indigo-500/30 p-6 rounded-2xl mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Brain size={120} />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Brain size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-indigo-400">Qubra AI Tutor</h3>
              <p className="text-xs text-indigo-400/60 font-mono">Confidence: {Math.round(doubt.aiConfidence * 100)}%</p>
            </div>
          </div>
          <p className="text-indigo-100/90 whitespace-pre-wrap leading-relaxed relative z-10">
            {doubt.aiAnswer}
          </p>
        </div>
      )}

      {/* Human Answers */}
      <div className="mb-8">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          Community Answers
          <span className="bg-white/10 text-white/80 text-xs px-2 py-0.5 rounded-full">{doubt.answers?.length || 0}</span>
        </h3>
        <div className="space-y-4">
          {doubt.answers?.map((ans: any) => (
            <div key={ans.id} className="bg-white/5 border border-white/10 p-5 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-white">
                    {ans.user.fullName?.[0] || "?"}
                  </div>
                  <span className="text-sm text-white/80">{ans.user.fullName || "User"}</span>
                </div>
                {ans.isAccepted && (
                  <span className="flex items-center gap-1.5 text-xs text-green-400 font-bold uppercase tracking-wider bg-green-400/10 px-2 py-1 rounded">
                    <CheckCircle2 size={14} /> Accepted Answer
                  </span>
                )}
              </div>
              <p className="text-white/80 whitespace-pre-wrap mb-4">{ans.body}</p>
              <div className="flex items-center gap-2 text-white/40 text-sm">
                <button className="flex items-center gap-1 hover:text-white transition-colors">
                  <ThumbsUp size={14} /> {ans.upvotes}
                </button>
                <span className="mx-2">•</span>
                <span>{new Date(ans.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))}
          {doubt.answers?.length === 0 && (
            <div className="text-white/40 text-sm text-center py-6 border border-white/5 border-dashed rounded-xl">
              No human answers yet.
            </div>
          )}
        </div>
      </div>

      {/* Your Answer */}
      <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4">Add your answer</h3>
        <textarea
          value={answerBody}
          onChange={(e) => setAnswerBody(e.target.value)}
          placeholder="Help out your peer..."
          className="w-full h-24 bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white mb-4 focus:border-indigo-500 outline-none resize-none"
        />
        <div className="flex justify-end">
          <button
            onClick={handleAnswer}
            disabled={!answerBody}
            className="px-6 py-2 bg-white hover:bg-gray-200 text-black font-semibold rounded-lg disabled:opacity-50"
          >
            Submit Answer
          </button>
        </div>
      </div>
    </div>
  );
}
