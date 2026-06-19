'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { fetchApi, API_BASE_URL } from '@/lib/api';

interface BattleState {
  id: string;
  challengerId: string;
  opponentId: string;
  status: 'PENDING' | 'ACCEPTED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  currentQuestionId: string | null;
  challengerScore: number;
  opponentScore: number;
  winnerId: string | null;
  qubitsWagered: number;
  questions: any[];
}

function BattleRoomClient() {
  const searchParams = useSearchParams();
  const battleId = searchParams.get('id');
  
  const [targetId, setTargetId] = useState('');
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [myId, setMyId] = useState<string | null>(null);
  const [eventLog, setEventLog] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  
  const eventSourceRef = useRef<EventSource | null>(null);

  // Initialize My ID (mocked from API token/auth in real flow)
  useEffect(() => {
    // We fetch current user to know which side we are
    fetchApi('/api/auth/me')
      .then(res => setMyId(res.data?.id || res.id))
      .catch(() => setMyId('dummy_user_id')); // Fallback for dev
  }, []);

  // Subscribe to SSE when battle is active
  useEffect(() => {
    if (!battleId) return;

    // We fetch initial state first
    fetchApi(`/api/battle/${battleId}/result`)
      .then(res => setBattle(res))
      .catch(console.error);

    // Setup SSE
    const sseUrl = `${API_BASE_URL}/api/battle/${battleId}/stream`;
    const es = new EventSource(sseUrl);
    
    es.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setEventLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${event.data}`]);
      
      if (data.type === 'BATTLE_START') {
        setBattle(prev => prev ? { ...prev, status: 'ACTIVE', currentQuestionId: data.question.id, questions: [data.question] } : null);
        setSelectedOption(null);
      } else if (data.type === 'QUESTION_NEXT') {
        setBattle(prev => prev ? { ...prev, currentQuestionId: data.question.id, questions: [...prev.questions, data.question] } : null);
        setSelectedOption(null);
      } else if (data.type === 'SCORE_UPDATE') {
        setBattle(prev => prev ? { ...prev, challengerScore: data.scores.challenger, opponentScore: data.scores.opponent } : null);
      } else if (data.type === 'BATTLE_END') {
        setBattle(prev => prev ? { ...prev, status: 'COMPLETED', winnerId: data.winnerId } : null);
        es.close();
      }
    };

    es.onerror = (err) => {
      console.error("SSE Error:", err);
      es.close();
    };

    eventSourceRef.current = es;

    return () => {
      es.close();
    };
  }, [battleId]);

  const handleChallenge = async () => {
    if (!targetId) return;
    try {
      const res = await fetchApi(`/api/battle/challenge/${targetId}`, { method: 'POST' });
      window.location.search = `?id=${res.id}`;
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleAccept = async () => {
    if (!battleId) return;
    try {
      await fetchApi(`/api/battle/${battleId}/accept`, { method: 'POST' });
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleAnswer = async (index: number) => {
    if (!battleId || !battle?.currentQuestionId || selectedOption !== null) return;
    setSelectedOption(index);
    try {
      await fetchApi(`/api/battle/${battleId}/answer`, { 
        method: 'POST',
        body: JSON.stringify({ questionId: battle.currentQuestionId, answerIndex: index })
      });
    } catch (e: any) {
      alert(e.message);
      setSelectedOption(null);
    }
  };

  // Render Lobby if no battleId
  if (!battleId) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center p-8">
        <div className="bg-white/5 p-8 rounded-2xl border border-white/10 w-full max-w-md text-center">
          <div className="text-6xl mb-6">⚔️</div>
          <h1 className="text-3xl font-bold mb-2 text-orange-400">Battle Mode</h1>
          <p className="text-white/50 mb-8">Challenge a friend or find a random opponent!</p>

          {/* Quick Match */}
          <button
            onClick={async () => {
              try {
                const res = await fetchApi('/api/battle/matchmake', { method: 'POST' });
                if (res.sessionId) {
                  window.location.search = `?id=${res.sessionId}`;
                }
              } catch (e: any) {
                alert(e.message);
              }
            }}
            className="w-full mb-4 py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-2xl text-lg transition-all active:scale-95 shadow-lg shadow-orange-500/20"
          >
            ⚡ Quick Match
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-white/30 text-xs">or challenge directly</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Opponent User ID"
              value={targetId}
              onChange={e => setTargetId(e.target.value)}
              className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
            />
            <button
              onClick={handleChallenge}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-xl transition-colors"
            >
              Challenge
            </button>
          </div>
        </div>
      </div>
    );
  }


  // Loading Battle state
  if (!battle) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center">
        <div className="animate-spin text-orange-500 text-4xl">⚔️</div>
      </div>
    );
  }

  const isChallenger = myId === battle.challengerId;
  const myScore = isChallenger ? battle.challengerScore : battle.opponentScore;
  const oppScore = isChallenger ? battle.opponentScore : battle.challengerScore;
  
  const currentQ = battle.questions?.find(q => q.id === battle.currentQuestionId);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col p-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-white/5 rounded-2xl border border-white/10 p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center font-bold text-xl border border-blue-500/30">
            {myScore}
          </div>
          <div>
            <p className="text-xs text-white/50 uppercase font-bold tracking-wider">You</p>
            <p className="font-medium text-blue-300 truncate w-24">Player</p>
          </div>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="text-2xl font-black bg-gradient-to-r from-orange-500 to-red-500 text-transparent bg-clip-text">
            VS
          </div>
          <span className={`text-xs px-2 py-0.5 mt-1 rounded-full border ${
            battle.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
            battle.status === 'COMPLETED' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' :
            'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
          }`}>
            {battle.status}
          </span>
        </div>

        <div className="flex items-center gap-4 flex-row-reverse">
          <div className="w-12 h-12 bg-red-500/20 text-red-400 rounded-xl flex items-center justify-center font-bold text-xl border border-red-500/30">
            {oppScore}
          </div>
          <div className="text-right">
            <p className="text-xs text-white/50 uppercase font-bold tracking-wider">Opponent</p>
            <p className="font-medium text-red-300 truncate w-24">
              {isChallenger ? battle.opponentId.slice(0,6) : battle.challengerId.slice(0,6)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex gap-6">
        {/* Left: Question Area */}
        <div className="flex-1 flex flex-col bg-white/5 border border-white/10 rounded-2xl p-8 relative overflow-hidden">
          {/* Status Overlay */}
          {battle.status === 'PENDING' && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-10">
              <div className="text-5xl mb-4 animate-bounce">⏳</div>
              <h2 className="text-2xl font-bold mb-2">Waiting for Opponent...</h2>
              <p className="text-white/50 mb-6">Wager: {battle.qubitsWagered} 💎</p>
              {!isChallenger && (
                <button 
                  onClick={handleAccept}
                  className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-green-500/20 transition-all"
                >
                  Accept Battle
                </button>
              )}
            </div>
          )}

          {battle.status === 'COMPLETED' && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-10">
              <div className="text-7xl mb-6">
                {battle.winnerId === myId ? '🏆' : battle.winnerId === null ? '🤝' : '💀'}
              </div>
              <h2 className={`text-4xl font-black mb-2 ${
                battle.winnerId === myId ? 'text-yellow-400' : 
                battle.winnerId === null ? 'text-gray-400' : 'text-red-500'
              }`}>
                {battle.winnerId === myId ? 'VICTORY!' : battle.winnerId === null ? 'DRAW!' : 'DEFEAT'}
              </h2>
              <p className="text-white/70 text-lg mb-8">
                Final Score: <span className="text-blue-400 font-bold">{myScore}</span> - <span className="text-red-400 font-bold">{oppScore}</span>
              </p>
              <button onClick={() => window.location.href = '/test/battle'} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-colors">
                Back to Lobby
              </button>
            </div>
          )}

          {/* Question Content */}
          {battle.status === 'ACTIVE' && currentQ && (
            <>
              <div className="flex justify-between items-center mb-6">
                <span className="text-orange-400 font-mono text-sm bg-orange-500/10 px-3 py-1 rounded-lg border border-orange-500/20">
                  Question ID: {currentQ.id.slice(0,8)}
                </span>
                {/* Visual Timer Bar (Mocked for UI feel) */}
                <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500 w-full origin-left animate-[shrink_15s_linear_forwards]"></div>
                </div>
              </div>

              <h2 className="text-2xl leading-relaxed mb-8 font-medium">
                {currentQ.questionEn || currentQ.questionTa}
              </h2>

              <div className="flex flex-col gap-4 mt-auto">
                {['A', 'B', 'C', 'D'].map((label, idx) => {
                  const options = currentQ.optionsEn?.length ? currentQ.optionsEn : currentQ.optionsTa;
                  return (
                    <button 
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      disabled={selectedOption !== null}
                      className={`p-4 text-left rounded-xl transition-all border flex items-center ${
                        selectedOption === idx 
                          ? 'bg-orange-500/20 border-orange-500 text-orange-300 scale-[0.98]' 
                          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/30'
                      }`}
                    >
                      <span className="w-8 h-8 rounded-lg bg-black/30 flex items-center justify-center mr-4 text-sm font-bold text-white/50">
                        {label}
                      </span>
                      {options[idx]}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Right: Real-time Event Log */}
        <div className="w-80 flex flex-col bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/10 bg-black/20 font-bold text-sm tracking-wider uppercase text-white/50">
            Live Events
          </div>
          <div className="flex-1 p-4 overflow-y-auto font-mono text-xs flex flex-col gap-2">
            {eventLog.map((log, i) => (
              <div key={i} className={`p-2 rounded border border-white/5 ${
                log.includes('BATTLE_START') ? 'bg-green-500/10 text-green-300' :
                log.includes('SCORE_UPDATE') ? 'bg-blue-500/10 text-blue-300' :
                log.includes('QUESTION_NEXT') ? 'bg-orange-500/10 text-orange-300' :
                log.includes('BATTLE_END') ? 'bg-purple-500/10 text-purple-300' :
                'bg-white/5 text-white/60'
              }`}>
                {log}
              </div>
            ))}
            {eventLog.length === 0 && (
              <div className="text-center text-white/30 italic mt-10">Waiting for events...</div>
            )}
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shrink {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
      `}} />
    </div>
  );
}

export default function BattleRoomPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center">Loading Battle Room...</div>}>
      <BattleRoomClient />
    </Suspense>
  );
}
