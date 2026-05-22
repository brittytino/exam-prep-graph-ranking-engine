import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Effect, Fiber, Schedule, Duration } from "effect";
import { testEngineService } from "./testEngineService";
import { useRouter } from "next/navigation";
import { ClientAnswer } from "./testEngineSchema";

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
  }, [session, sessionId, router]);

  // Effect-powered Heartbeat Loop
  useEffect(() => {
    if (!session || session.status !== "active") return;
    
    // Create an effect that loops every 30 seconds
    const heartbeatLoop = Effect.repeat(
      testEngineService.heartbeat(sessionId).pipe(
        // Catch all errors so the loop doesn't die silently
        Effect.catchAll(() => Effect.succeed(null))
      ),
      Schedule.spaced(Duration.seconds(30))
    );

    // Fork the effect to run in background
    const fiber = Effect.runFork(heartbeatLoop);

    // Cleanup: Interrupt the fiber when component unmounts or session changes
    return () => {
      Effect.runPromise(Fiber.interrupt(fiber));
    };
  }, [session, sessionId]);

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
    setAnswers(prev => ({ ...prev, [questionId]: index }));
    // We run the effect safely with retry logic via testEngineService
    Effect.runPromise(
      testEngineService.syncAnswer(sessionId, questionId, index).pipe(
        Effect.catchAll((err) => {
          console.error("Failed to sync answer", err);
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
