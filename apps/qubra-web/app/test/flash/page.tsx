'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchApi } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

interface FlashQuestion {
  id: string;
  questionTa: string;
  questionEn: string | null;
  optionsTa: string[];
  optionsEn: string[];
  difficulty: string;
  languageMode: string;
}

interface FlashChallenge {
  id: string;
  date: string;
  opensAt: string;
  closesAt: string;
  totalAttempts: number;
  questions: FlashQuestion[];
  attempt: FlashAttempt | null;
}

interface FlashAttempt {
  id: string;
  score: number;
  isPerfect: boolean;
  correct: number;
  totalQuestions: number;
  qubitEarned: number;
  submittedAt: string;
}

interface LeaderboardEntry {
  userId: string;
  score: number;
  rank: number;
}

type Phase = 'loading' | 'closed' | 'lobby' | 'quiz' | 'result' | 'leaderboard' | 'already_done';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const PER_QUESTION_SECS = 30;

// ─── Flash Challenge Page ─────────────────────────────────────────────────────

export default function FlashChallengePage() {
  const [challenge, setChallenge]     = useState<FlashChallenge | null>(null);
  const [phase, setPhase]             = useState<Phase>('loading');
  const [lang, setLang]               = useState<'ta' | 'en'>('ta');
  const [currentQ, setCurrentQ]       = useState(0);
  const [answers, setAnswers]         = useState<{ questionId: string; selected: number; timeTakenMs: number }[]>([]);
  const [selectedOption, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft]       = useState(PER_QUESTION_SECS);
  const [qStartTime, setQStartTime]   = useState(0);
  const [result, setResult]           = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<{ entries: LeaderboardEntry[]; myRank: number | null } | null>(null);
  const [submitting, setSubmitting]   = useState(false);
  const timerRef                      = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Load today's challenge ─────────────────────────────────────────────────

  const loadChallenge = useCallback(async () => {
    try {
      const data: FlashChallenge = await fetchApi('/api/flash/today');
      setChallenge(data);

      if (!data) { setPhase('closed'); return; }
      if (data.attempt) { setPhase('already_done'); return; }

      const now = new Date();
      const opens  = new Date(data.opensAt);
      const closes = new Date(data.closesAt);

      if (now < opens || now > closes) { setPhase('closed'); return; }

      setPhase('lobby');
    } catch {
      setPhase('closed');
    }
  }, []);

  useEffect(() => { loadChallenge(); }, [loadChallenge]);

  // ── Start quiz ─────────────────────────────────────────────────────────────

  const startQuiz = async () => {
    if (!challenge) return;
    try {
      await fetchApi('/api/flash/start', { method: 'POST' });
      setCurrentQ(0);
      setAnswers([]);
      setPhase('quiz');
      startQuestionTimer();
    } catch (e: any) {
      alert(e.message);
    }
  };

  // ── Timer ──────────────────────────────────────────────────────────────────

  const startQuestionTimer = () => {
    setTimeLeft(PER_QUESTION_SECS);
    setQStartTime(Date.now());
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          handleAutoSkip();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const handleAutoSkip = () => {
    setSelected(null);
    recordAnswer(-1); // -1 = unanswered (will be wrong)
  };

  // ── Record answer & advance ────────────────────────────────────────────────

  const recordAnswer = useCallback((optionIndex: number) => {
    if (!challenge) return;
    const q = challenge.questions[currentQ];
    if (!q) return;

    const timeTakenMs = Math.min(Date.now() - qStartTime, PER_QUESTION_SECS * 1000);
    const newAnswers = [
      ...answers,
      { questionId: q.id, selected: optionIndex < 0 ? 0 : optionIndex, timeTakenMs },
    ];
    setAnswers(newAnswers);

    if (timerRef.current) clearInterval(timerRef.current);

    setTimeout(() => {
      if (currentQ + 1 < challenge.questions.length) {
        setCurrentQ((q) => q + 1);
        setSelected(null);
        startQuestionTimer();
      } else {
        submitQuiz(newAnswers);
      }
    }, optionIndex >= 0 ? 800 : 0);
  }, [challenge, currentQ, answers, qStartTime]);

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return; // already answered
    setSelected(idx);
    if (timerRef.current) clearInterval(timerRef.current);
    recordAnswer(idx);
  };

  // ── Submit ─────────────────────────────────────────────────────────────────

  const submitQuiz = async (finalAnswers: typeof answers) => {
    if (!challenge) return;
    setSubmitting(true);
    try {
      const res = await fetchApi('/api/flash/submit', {
        method: 'POST',
        body: JSON.stringify({ flashId: challenge.id, answers: finalAnswers }),
      });
      setResult(res);
      setPhase('result');
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Leaderboard ────────────────────────────────────────────────────────────

  const loadLeaderboard = async () => {
    try {
      const lb = await fetchApi('/api/flash/leaderboard');
      setLeaderboard(lb);
      setPhase('leaderboard');
    } catch {}
  };

  // ── Cleanup ────────────────────────────────────────────────────────────────
  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  // ── Render ─────────────────────────────────────────────────────────────────

  if (phase === 'loading') return <LoadingScreen />;

  if (phase === 'closed' || !challenge) return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-white">
      <div className="text-center">
        <div className="text-6xl mb-4">⚡</div>
        <h1 className="text-3xl font-bold mb-2 text-orange-400">Flash Challenge</h1>
        <p className="text-white/60">No challenge available today. Check back tomorrow!</p>
      </div>
    </div>
  );

  if (phase === 'already_done' && challenge.attempt) return (
    <AlreadyDoneScreen attempt={challenge.attempt} onLeaderboard={loadLeaderboard} />
  );

  if (phase === 'lobby') return (
    <LobbyScreen challenge={challenge} lang={lang} setLang={setLang} onStart={startQuiz} />
  );

  if (phase === 'quiz') {
    const q = challenge.questions[currentQ];
    if (!q) return null;
    const options = lang === 'en' && q.optionsEn.length ? q.optionsEn : q.optionsTa;
    const questionText = lang === 'en' && q.questionEn ? q.questionEn : q.questionTa;
    const progress = ((currentQ) / challenge.questions.length) * 100;

    return (
      <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col">
        {/* Progress bar */}
        <div className="h-1 bg-white/10">
          <div className="h-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-500"
            style={{ width: `${progress}%` }} />
        </div>

        <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <span className="text-white/50 text-sm">Question {currentQ + 1} / {challenge.questions.length}</span>
            <div className={`font-mono text-xl font-bold tabular-nums px-4 py-1 rounded-lg border ${
              timeLeft <= 10 ? 'text-red-400 border-red-500/30 bg-red-500/10 animate-pulse'
                             : 'text-orange-400 border-orange-500/30 bg-orange-500/10'
            }`}>
              {String(timeLeft).padStart(2, '0')}s
            </div>
          </div>

          {/* Difficulty badge */}
          <span className={`self-start text-xs px-2 py-0.5 rounded-full mb-4 font-medium ${
            q.difficulty === 'EASY'   ? 'bg-green-500/20 text-green-400' :
            q.difficulty === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400' :
                                        'bg-red-500/20 text-red-400'
          }`}>
            {q.difficulty}
          </span>

          {/* Question */}
          <h2 className="text-xl font-semibold leading-relaxed mb-8 flex-1">{questionText}</h2>

          {/* Options */}
          <div className="flex flex-col gap-3 mb-6">
            {options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleSelectOption(i)}
                disabled={selectedOption !== null || submitting}
                className={`p-4 rounded-xl border text-left transition-all duration-200 font-medium ${
                  selectedOption === i
                    ? 'bg-orange-500/20 border-orange-400 text-orange-300 scale-[0.99]'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                <span className="text-white/40 mr-3 text-sm">{OPTION_LABELS[i]})</span>
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) return (
    <ResultScreen result={result} onLeaderboard={loadLeaderboard} />
  );

  if (phase === 'leaderboard' && leaderboard) return (
    <LeaderboardScreen leaderboard={leaderboard} onBack={() => setPhase(result ? 'result' : 'already_done')} />
  );

  return null;
}

// ─── Sub-screens ──────────────────────────────────────────────────────────────

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-white/50 text-sm">Loading challenge...</p>
      </div>
    </div>
  );
}

function LobbyScreen({ challenge, lang, setLang, onStart }: {
  challenge: FlashChallenge;
  lang: 'ta' | 'en';
  setLang: (l: 'ta' | 'en') => void;
  onStart: () => void;
}) {
  const closes = new Date(challenge.closesAt);
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-white p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">⚡</div>
          <h1 className="text-3xl font-bold text-orange-400">Daily Flash</h1>
          <p className="text-white/50 mt-2 text-sm">
            {challenge.questions.length} questions · Closes at {closes.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="text-white/30 text-xs mt-1">{challenge.totalAttempts.toLocaleString()} students attempted today</p>
        </div>

        <div className="bg-white/5 rounded-2xl p-6 border border-white/10 mb-6 space-y-3 text-sm text-white/70">
          <p>⏱️ <strong className="text-white">30 seconds</strong> per question</p>
          <p>⚡ Answer faster for a <strong className="text-white">higher score</strong></p>
          <p>🎯 Perfect score = <strong className="text-amber-400">25 Qubits</strong> · Complete = <strong className="text-green-400">10 Qubits</strong></p>
          <p>🏆 Compete on the <strong className="text-white">district leaderboard</strong></p>
        </div>

        {/* Language toggle */}
        <div className="flex gap-2 mb-6">
          {(['ta', 'en'] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-colors ${
                lang === l
                  ? 'bg-orange-500 border-orange-500 text-white'
                  : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
              }`}>
              {l === 'ta' ? 'தமிழ்' : 'English'}
            </button>
          ))}
        </div>

        <button onClick={onStart}
          className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-2xl font-bold text-lg shadow-xl transition-all active:scale-95">
          Start Challenge ⚡
        </button>
      </div>
    </div>
  );
}

function ResultScreen({ result, onLeaderboard }: { result: any; onLeaderboard: () => void }) {
  const pct = Math.round((result.correct / result.total) * 100);
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-white p-6">
      <div className="max-w-md w-full text-center">
        <div className="text-6xl mb-4">{result.isPerfect ? '🎯' : pct >= 60 ? '✅' : '📝'}</div>
        <h1 className="text-3xl font-bold mb-1">
          {result.isPerfect ? 'Perfect Score!' : 'Challenge Complete!'}
        </h1>
        <p className="text-white/50 mb-8">
          {result.correct} / {result.total} correct
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Score', value: result.score.toLocaleString(), color: 'text-orange-400' },
            { label: 'Qubits', value: `+${result.qubitEarned} 💎`, color: 'text-amber-400' },
            { label: 'Accuracy', value: `${pct}%`, color: pct === 100 ? 'text-green-400' : 'text-white' },
          ].map((s) => (
            <div key={s.label} className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-white/40 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <button onClick={onLeaderboard}
          className="w-full py-3 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl font-medium transition-colors">
          🏆 View Leaderboard
        </button>
      </div>
    </div>
  );
}

function AlreadyDoneScreen({ attempt, onLeaderboard }: { attempt: FlashAttempt; onLeaderboard: () => void }) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-white p-6">
      <div className="max-w-sm w-full text-center">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="text-2xl font-bold mb-1">Already Attempted!</h1>
        <p className="text-white/50 text-sm mb-6">You scored <strong className="text-orange-400">{attempt.score.toLocaleString()}</strong> points today</p>
        <div className="bg-white/5 rounded-xl p-4 border border-white/10 mb-6 text-sm space-y-2">
          <div className="flex justify-between"><span className="text-white/50">Correct</span><span>{attempt.totalQuestions} questions</span></div>
          <div className="flex justify-between"><span className="text-white/50">Qubits Earned</span><span className="text-amber-400">+{attempt.qubitEarned} 💎</span></div>
          <div className="flex justify-between"><span className="text-white/50">Perfect</span><span>{attempt.isPerfect ? '🎯 Yes!' : 'No'}</span></div>
        </div>
        <button onClick={onLeaderboard}
          className="w-full py-3 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 rounded-xl font-medium text-orange-400 transition-colors">
          🏆 View Leaderboard
        </button>
      </div>
    </div>
  );
}

function LeaderboardScreen({ leaderboard, onBack }: {
  leaderboard: { entries: LeaderboardEntry[]; myRank: number | null };
  onBack: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={onBack} className="text-white/50 hover:text-white">← Back</button>
          <h1 className="text-xl font-bold">🏆 Today&apos;s Leaderboard</h1>
        </div>

        {leaderboard.myRank && (
          <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4 mb-4 flex justify-between items-center">
            <span className="text-orange-300 text-sm">Your Rank</span>
            <span className="text-2xl font-bold text-orange-400">#{leaderboard.myRank}</span>
          </div>
        )}

        <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
          {leaderboard.entries.slice(0, 20).map((entry, i) => (
            <div key={entry.userId}
              className={`flex items-center gap-4 px-5 py-3 border-b border-white/5 last:border-0 ${
                entry.rank <= 3 ? 'bg-amber-500/5' : ''
              }`}>
              <span className={`w-8 text-center font-bold text-sm ${
                entry.rank === 1 ? 'text-yellow-400' :
                entry.rank === 2 ? 'text-gray-300' :
                entry.rank === 3 ? 'text-amber-600' : 'text-white/30'
              }`}>
                {entry.rank <= 3 ? ['🥇','🥈','🥉'][entry.rank - 1] : `#${entry.rank}`}
              </span>
              <span className="flex-1 text-sm text-white/80 font-mono">
                {entry.userId.slice(0, 8)}...
              </span>
              <span className="text-orange-400 font-bold text-sm tabular-nums">
                {entry.score.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
