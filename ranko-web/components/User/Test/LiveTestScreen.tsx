"use client";

import React, { useState } from "react";
import { useLiveTest } from "@/features/test-engine/useLiveTest";
import { useProctoring } from "@/features/proctoring/useProctoring";
import { ProctoringOverlays } from "@/components/User/Proctoring/ProctoringOverlays";
import { 
  ChevronLeft, ChevronRight, Bookmark, AlertCircle, 
  Clock, CheckCircle, Flag, Play, LayoutGrid 
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

export function LiveTestScreen({ sessionId: propSessionId }: { sessionId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = propSessionId || searchParams.get("sessionId");

  if (!sessionId) {
    return <div>Invalid session ID</div>;
  }
  const {
    session,
    isLoading,
    error,
    timeRemaining,
    answers,
    markedForReview,
    selectAnswer,
    clearAnswer,
    toggleMarkForReview,
    submitTest
  } = useLiveTest(sessionId);

  const { state: proctoringState, isFullscreen, enterFullscreen, acknowledgeWarning } = useProctoring(sessionId);

  const [currentIndex, setCurrentIndex] = useState(0);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-500 font-bold">Loading Test Environment...</p>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-red-100 max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Test Session Error</h2>
          <p className="text-gray-500 mb-6">{error?.message || "Session not found or expired."}</p>
          <button 
            onClick={() => router.push("/dashboard")}
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const items = session.items || [];
  const currentItem = items[currentIndex];
  const question = currentItem?.question;

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (questionId: string) => {
    if (markedForReview.has(questionId) && answers[questionId] !== undefined && answers[questionId] !== null) {
      return "bg-purple-100 text-purple-600 border-purple-200"; // Answered & Marked
    }
    if (markedForReview.has(questionId)) {
      return "bg-orange-100 text-orange-600 border-orange-200"; // Marked
    }
    if (answers[questionId] !== undefined && answers[questionId] !== null) {
      return "bg-emerald-100 text-emerald-600 border-emerald-200"; // Answered
    }
    return "bg-white text-gray-500 border-gray-200"; // Not Answered
  };

  return (
    <>
      <ProctoringOverlays 
        state={proctoringState} 
        isFullscreen={isFullscreen} 
        enterFullscreen={enterFullscreen} 
        acknowledgeWarning={acknowledgeWarning} 
      />
      
      {/* We only render the actual UI if there is no blackout, otherwise we hide it.
          Alternatively, the blackout just covers everything. It's z-[9999], so covering works fine. */}
      
      <div className="flex flex-col h-screen bg-[#F8FAFC]">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-lg font-black text-[#0F172A]">{session.mode === 'daily' ? 'Daily Mini Test' : 'Test Session'}</h1>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{items.length} Questions</p>
          </div>
          
          <div className="flex items-center gap-6">
            {timeRemaining !== null && (
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold ${timeRemaining < 300 ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                <Clock size={18} />
                <span className="text-lg tracking-wider font-mono">{formatTime(timeRemaining)}</span>
              </div>
            )}
            
            <button 
              onClick={() => {
                if (window.confirm("Are you sure you want to submit this test?")) {
                  submitTest();
                }
              }}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm flex items-center gap-2"
            >
              <CheckCircle size={18} /> Submit Test
            </button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Left Side: Question Area */}
          <div className="flex-1 flex flex-col p-6 overflow-y-auto">
            {question && (
              <div className="max-w-3xl mx-auto w-full space-y-6">
                
                <div className="flex justify-between items-center mb-6">
                  <span className="bg-gray-100 text-gray-600 font-bold px-3 py-1 rounded-lg text-sm">
                    Question {currentIndex + 1} of {items.length}
                  </span>
                  
                  <div className="flex gap-4">
                    <span className="text-emerald-600 font-bold text-sm">+{question.marks} Marks</span>
                    <span className="text-red-500 font-bold text-sm">-0.0 Marks</span>
                  </div>
                </div>

                {/* Question Text */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="text-[#0F172A] font-medium text-lg leading-relaxed mb-6">
                    {question.languageMode === 'ta' ? question.questionTa : question.questionEn || question.questionTa}
                  </h3>
                  
                  {/* Options */}
                  <div className="space-y-3">
                    {(question.languageMode === 'ta' ? question.optionsTa : question.optionsEn || question.optionsTa)?.map((opt: string, idx: number) => {
                      const isSelected = answers[question.id] === idx;
                      return (
                        <button
                          key={idx}
                          onClick={() => selectAnswer(question.id, idx)}
                          className={`w-full text-left p-4 rounded-xl border transition-all flex gap-4 items-start ${
                            isSelected 
                              ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' 
                              : 'bg-white border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-300 text-gray-500'
                          }`}>
                            <span className="text-xs font-bold">{String.fromCharCode(65 + idx)}</span>
                          </div>
                          <span className={`font-medium ${isSelected ? 'text-blue-900' : 'text-gray-700'}`}>{opt}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="flex justify-between items-center mt-8">
                  <div className="flex gap-3">
                    <button 
                      onClick={() => toggleMarkForReview(question.id)}
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all border ${
                        markedForReview.has(question.id) 
                          ? 'bg-orange-50 text-orange-600 border-orange-200' 
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <Flag size={18} /> Mark for Review
                    </button>
                    <button 
                      onClick={() => clearAnswer(question.id)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-all"
                    >
                      Clear Response
                    </button>
                  </div>

                  <div className="flex gap-3">
                    <button 
                      disabled={currentIndex === 0}
                      onClick={() => setCurrentIndex(prev => prev - 1)}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-all"
                    >
                      <ChevronLeft size={18} /> Previous
                    </button>
                    <button 
                      onClick={() => {
                        if (currentIndex < items.length - 1) {
                          setCurrentIndex(prev => prev + 1);
                        } else {
                          if (window.confirm("You have reached the end. Do you want to submit?")) {
                            submitTest();
                          }
                        }
                      }}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold bg-[#0F172A] text-white hover:bg-[#1E293B] transition-all"
                    >
                      {currentIndex < items.length - 1 ? 'Save & Next' : 'Save & Submit'} <ChevronRight size={18} />
                    </button>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* Right Side: Question Palette */}
          <div className="w-[320px] bg-white border-l border-gray-100 flex flex-col shrink-0">
            <div className="p-5 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-bold text-[#0F172A] flex items-center gap-2 mb-4">
                <LayoutGrid size={18} className="text-gray-400" /> Question Palette
              </h3>
              
              <div className="grid grid-cols-2 gap-3 text-xs font-bold text-gray-500">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-emerald-100 border border-emerald-200"></div> Answered
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-orange-100 border border-orange-200"></div> Marked
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-purple-100 border border-purple-200"></div> Ans & Marked
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-white border border-gray-200"></div> Not Visited
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="grid grid-cols-5 gap-2">
                {items.map((item: any, idx: number) => {
                  const isCurrent = idx === currentIndex;
                  const statusColor = getStatusColor(item.question.id);
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`aspect-square rounded-xl flex items-center justify-center font-bold text-sm border transition-all ${statusColor} ${
                        isCurrent ? 'ring-2 ring-offset-2 ring-blue-500 scale-105' : 'hover:brightness-95'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
