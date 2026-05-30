"use client";

import React, { useState, useEffect } from 'react';
import { 
  Brain, RotateCcw, CheckCircle2, ChevronRight, Check, X,
  Clock, Zap, Calendar, ArrowRight, Activity, Flame
} from 'lucide-react';

export function RevisionScreen() {
  const [cards, setCards] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const fetchCards = async () => {
      try {
        const res = await fetch('/api/learning/revision');
        const data = await res.json();
        if (data.success) {
          setCards(data.data.cards);
          setStats({
            totalDue: data.data.totalDue,
            newCards: data.data.newCards,
            streakDays: data.data.streakDays
          });
        }
      } catch (err) {
        console.error('Failed to fetch revision cards', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCards();
  }, []);

  const handleRating = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    // In a real app, send rating to backend API
    setShowAnswer(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCompleted(true);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (completed || cards.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#F8FAFC]">
        <div className="bg-white p-12 rounded-[2rem] shadow-sm border border-gray-100 text-center max-w-lg w-full">
          <div className="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">You're All Caught Up!</h2>
          <p className="text-gray-500 font-medium mb-8">You've completed all your scheduled reviews for today. Great job keeping your memory fresh.</p>
          <div className="grid grid-cols-2 gap-4 mb-8">
             <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Reviewed Today</p>
                <p className="text-2xl font-black text-gray-900">{cards.length}</p>
             </div>
             <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
                <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Study Streak</p>
                <p className="text-2xl font-black text-orange-600 flex items-center justify-center gap-1"><Flame size={20} /> {stats?.streakDays || 1} Days</p>
             </div>
          </div>
          <button onClick={() => window.location.href = '/user/dashboard'} className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-md">
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]">
      {/* Header */}
      <div className="px-8 py-6 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm">
            <Brain size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Revision Center</h1>
            <p className="text-sm font-medium text-gray-500">AI-powered Spaced Repetition (SM-2)</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Session Progress</span>
            <div className="flex items-center gap-3">
              <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-500 ease-out" 
                  style={{ width: `${(currentIndex / cards.length) * 100}%` }}
                />
              </div>
              <span className="text-sm font-bold text-gray-900">{currentIndex + 1} / {cards.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-8 flex items-start justify-center custom-scrollbar">
        <div className="w-full max-w-3xl flex flex-col items-center">
          
          {/* Card */}
          <div className="w-full bg-white rounded-[2rem] shadow-sm border border-gray-100 min-h-[400px] flex flex-col relative overflow-hidden transition-all duration-300">
            {/* Topic Tag */}
            <div className="absolute top-6 left-8">
              <span className="px-3 py-1 bg-gray-50 text-gray-500 border border-gray-200 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                {currentCard.topicName}
              </span>
            </div>

            {/* Question */}
            <div className="flex-1 flex items-center justify-center p-12 text-center mt-12">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                {currentCard.question}
              </h2>
            </div>

            {/* Divider */}
            {showAnswer && (
              <div className="w-full h-px bg-gray-100 relative">
                <div className="absolute left-1/2 -translate-x-1/2 -top-3 px-4 bg-white text-[10px] font-black text-gray-300 uppercase tracking-widest">
                  Answer
                </div>
              </div>
            )}

            {/* Answer */}
            {showAnswer && (
              <div className="flex-1 flex items-center justify-center p-12 text-center bg-gray-50/50">
                <p className="text-xl md:text-2xl font-medium text-blue-700">
                  {currentCard.answer}
                </p>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="w-full mt-8 flex items-center justify-center">
            {!showAnswer ? (
              <button 
                onClick={() => setShowAnswer(true)}
                className="w-full max-w-md py-4 bg-blue-600 text-white rounded-2xl text-lg font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 group"
              >
                Show Answer
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <div className="w-full max-w-2xl grid grid-cols-4 gap-4">
                <button 
                  onClick={() => handleRating('again')}
                  className="flex flex-col items-center justify-center py-4 px-2 bg-white border-2 border-red-100 rounded-2xl hover:border-red-500 hover:bg-red-50 transition-all group"
                >
                  <span className="text-red-500 font-bold mb-1">Again</span>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest group-hover:text-red-400">&lt; 1m</span>
                </button>
                <button 
                  onClick={() => handleRating('hard')}
                  className="flex flex-col items-center justify-center py-4 px-2 bg-white border-2 border-orange-100 rounded-2xl hover:border-orange-500 hover:bg-orange-50 transition-all group"
                >
                  <span className="text-orange-500 font-bold mb-1">Hard</span>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest group-hover:text-orange-400">2d</span>
                </button>
                <button 
                  onClick={() => handleRating('good')}
                  className="flex flex-col items-center justify-center py-4 px-2 bg-white border-2 border-green-100 rounded-2xl hover:border-green-500 hover:bg-green-50 transition-all group shadow-sm"
                >
                  <span className="text-green-600 font-bold mb-1 text-lg">Good</span>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest group-hover:text-green-500">4d</span>
                </button>
                <button 
                  onClick={() => handleRating('easy')}
                  className="flex flex-col items-center justify-center py-4 px-2 bg-white border-2 border-blue-100 rounded-2xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
                >
                  <span className="text-blue-500 font-bold mb-1">Easy</span>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest group-hover:text-blue-400">7d</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
