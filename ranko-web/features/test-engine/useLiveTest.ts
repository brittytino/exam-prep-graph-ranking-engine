import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Effect, Fiber, Schedule, Duration } from "effect";
import { testEngineService } from "./testEngineService";
import { useRouter } from "next/navigation";
import { ClientAnswer } from "./testEngineSchema";
import { saveAnswersOffline, getOfflineAnswers, clearOfflineAnswers } from "./offlineStorage";

export function useLiveTest(sessionId: string) {
  const router = useRouter();
  
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set());
  
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  
  const { data: session, isLoading, error } = useQuery({
    queryKey: ["test", "session", sessionId],
    queryFn: async () => {
      const res = await Effect.runPromise(testEngineService.getSession(sessionId));
      return res.session as any; // Type asserted for legacy component compat
    },
  });

  // Initialization & redirection
  useEffect(() => {
    if (!session) return;
    
    if (session.serverDeadline) {
      const deadline = new Date(session.serverDeadline).getTime();
      const diff = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      setTimeRemaining(diff);
    } else if (session.durationMinutes) {
      setTimeRemaining(session.durationMinutes * 60);
    }
    
    if (session.status === "submitted" || session.status === "expired") {
      router.push(`/user/tests/result/${sessionId}`);
    }

    // Load offline answers if any exist to recover from crash/reload
    getOfflineAnswers(sessionId).then(offlineAnswers => {
      if (offlineAnswers) {
        setAnswers(prev => ({ ...offlineAnswers, ...prev }));
      }
    });
  }, [session, sessionId, router]);

  // Effect-powered Heartbeat & SSE Sync Loop
  useEffect(() => {
    if (!session || session.status !== "active") return;
    
    // 1. Establish SSE for real-time timer sync and server commands
    const eventSource = new EventSource(`/api/tests/sync?sessionId=${sessionId}`);
    
    eventSource.addEventListener("heartbeat", (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.serverTime && session.serverDeadline) {
          const deadline = new Date(session.serverDeadline).getTime();
          const trueRemaining = Math.max(0, Math.floor((deadline - data.serverTime) / 1000));
          
          setTimeRemaining(prev => {
            // Only update if drift > 2 seconds to avoid jitter
            if (prev === null || Math.abs(prev - trueRemaining) > 2) {
              return trueRemaining;
            }
            return prev;
          });
        }
      } catch (err) {}
    });

    eventSource.addEventListener("terminated", () => {
      console.warn("Test session was terminated by server.");
      router.push(`/user/tests`);
    });

    let reconnectAttempts = 0;
    eventSource.onerror = () => {
      reconnectAttempts++;
      console.warn(`SSE connection lost. Reconnecting attempt ${reconnectAttempts}...`);
      eventSource.close();
      
      const backoffDelay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
      
      // Simulate exponential backoff by recreating the connection after a delay
      setTimeout(() => {
        if (document.visibilityState === 'visible') {
           // Basic reload strategy to reinitialize hook state if disconnected severely
           window.location.reload();
        }
      }, backoffDelay);
    };

    // 2. Active client ping (heartbeat)
    const heartbeatLoop = Effect.repeat(
      testEngineService.heartbeat(sessionId).pipe(
        Effect.catchAll(() => Effect.succeed(null))
      ),
      Schedule.spaced(Duration.seconds(30))
    );

    const fiber = Effect.runFork(heartbeatLoop);

    return () => {
      eventSource.close();
      Effect.runPromise(Fiber.interrupt(fiber));
    };
  }, [session, sessionId, router]);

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

  const selectAnswer = async (questionId: string, index: number | null) => {
    setAnswers(prev => {
      const next = { ...prev, [questionId]: index };
      saveAnswersOffline(sessionId, next);
      return next;
    });
    // We run the effect safely with retry logic via testEngineService
    Effect.runPromise(
      testEngineService.syncAnswer(sessionId, questionId, index).pipe(
        Effect.catchAll((err) => {
          console.error("Failed to sync answer (offline mode active)", err);
          return Effect.succeed(null);
        })
      )
    );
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
      
      const res = await Effect.runPromise(
        testEngineService.submitTest({
          sessionId,
          answers: answerArray,
          elapsedSeconds
        })
      );
      
      await clearOfflineAnswers(sessionId);
      router.push(`/user/tests/result/${res.attemptId}`);
    } catch (err) {
      console.error("Submission failed", err);
      // Show non-blocking console warning; UI may show toast elsewhere
      console.warn("Failed to submit test. Please try again.");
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
