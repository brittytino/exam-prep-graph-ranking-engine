import { useState, useEffect, useCallback, useRef } from "react";
import { testsApi } from "../../lib/api/tests";
import { TestSessionData, ClientAnswer } from "../../lib/schemas/tests";
import { useRouter } from "next/navigation";

export function useLiveTest(sessionId: string) {
  const router = useRouter();
  const [session, setSession] = useState<TestSessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set());
  
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  
  const fetchSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await testsApi.getSession(sessionId);
      setSession(res.session);
      
      // Initialize time remaining based on server deadline
      if (res.session.serverDeadline) {
        const deadline = new Date(res.session.serverDeadline).getTime();
        const now = Date.now();
        const diff = Math.max(0, Math.floor((deadline - now) / 1000));
        setTimeRemaining(diff);
      } else if (res.session.durationMinutes) {
        setTimeRemaining(res.session.durationMinutes * 60);
      }
      
      // If session is already submitted or expired, maybe redirect
      if (res.session.status === "submitted" || res.session.status === "expired") {
        router.push(`/user/tests/result/${sessionId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, router]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) return;
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev && prev <= 1) {
          clearInterval(interval);
          submitTest();
          return 0;
        }
        return prev ? prev - 1 : 0;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timeRemaining]);

  // Heartbeat every 30s
  useEffect(() => {
    if (!session || session.status !== "active") return;
    const interval = setInterval(() => {
      testsApi.heartbeat(sessionId).catch(console.error);
    }, 30000);
    return () => clearInterval(interval);
  }, [session, sessionId]);

  const selectAnswer = async (questionId: string, index: number | null) => {
    setAnswers(prev => ({ ...prev, [questionId]: index }));
    try {
      await testsApi.syncAnswer(sessionId, questionId, index);
    } catch (e) {
      console.error("Failed to sync answer", e);
    }
  };

  const toggleMarkForReview = (questionId: string) => {
    setMarkedForReview(prev => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  };

  const clearAnswer = (questionId: string) => {
    selectAnswer(questionId, null);
  };

  const submitTest = async () => {
    if (!session) return;
    try {
      const elapsedSeconds = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const answerArray: ClientAnswer[] = Object.entries(answers).map(([qId, sIdx]) => ({
        questionId: qId,
        selectedIndex: sIdx
      }));
      
      const res = await testsApi.submitTest({
        sessionId,
        answers: answerArray,
        elapsedSeconds
      });
      
      router.push(`/user/tests/result/${res.attemptId}`);
    } catch (err) {
      console.error("Submission failed", err);
      alert("Failed to submit test. Please try again.");
    }
  };

  return {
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
  };
}
