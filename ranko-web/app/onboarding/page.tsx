'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Effect } from "effect";

import { academicService } from '@/features/academic/academicService';
import { onboardingService } from '@/features/onboarding/onboardingService';

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  // Data
  const [exams, setExams] = useState<any[]>([]);
  
  // Form State
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [dailyGoal, setDailyGoal] = useState<number>(30);

  useEffect(() => {
    const init = async () => {
      try {
        // Fetch exams
        const resExams = await Effect.runPromise(academicService.listExams());
        setExams(resExams.exams as any[]);

        // Fetch progress for resumability
        const progressRes: any = await Effect.runPromise(onboardingService.getProgress());
        if (progressRes.isCompleted) {
          router.replace('/user');
          return;
        }

        const stepCompleted = progressRes.stepCompleted || 0;
        
        if (stepCompleted >= 1 && progressRes.steps?.step1) {
          setUsername(progressRes.steps.step1.username || '');
          setFullName(progressRes.steps.step1.fullName || '');
          setPhone(progressRes.steps.step1.phone || '');
        }
        if (stepCompleted >= 2 && progressRes.steps?.step2) {
          setSelectedExamId(progressRes.steps.step2.targetExamIds?.[0] || null);
        }
        if (stepCompleted >= 3 && progressRes.steps?.step3) {
          setDailyGoal(progressRes.steps.step3.dailyGoalMinutes || 30);
        }

        setCurrentStep(Math.min(stepCompleted + 1, 3));
      } catch (err) {
        console.error("Init error", err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [router]);

  const handleNext = async () => {
    setSaving(true);
    setError('');
    try {
      if (currentStep === 1) {
        if (!username || !fullName) throw new Error("Username and Full Name are required");
        await Effect.runPromise(onboardingService.saveStep1({ username, fullName, phone, referralCode: '' }));
        setCurrentStep(2);
      } else if (currentStep === 2) {
        if (!selectedExamId) throw new Error("Please select an exam");
        await Effect.runPromise(onboardingService.saveStep2({ locale: 'en-IN', targetExamIds: [selectedExamId] }));
        setCurrentStep(3);
      } else if (currentStep === 3) {
        await Effect.runPromise(onboardingService.saveStep3({ dailyGoalMinutes: dailyGoal, weakSubjectIds: [] }));
        await Effect.runPromise(onboardingService.complete());
        router.replace('/user');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save progress');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
        <p>Loading your progress...</p>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
      background: 'radial-gradient(circle at 20% 30%, rgba(59,130,246,0.08), transparent 40%), var(--bg-primary)'
    }}>
      <div style={{ width: '100%', maxWidth: '600px' }}>
        <div style={{ marginBottom: '48px' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px' }}>
            {currentStep === 1 ? 'Complete your Profile' : currentStep === 2 ? 'Choose your target exam' : 'Set your daily goal'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            Step {currentStep} of 3
          </p>
        </div>

        {error && (
          <div style={{ padding: '16px', marginBottom: '24px', backgroundColor: 'rgba(239,68,68,0.1)', color: 'rgb(239,68,68)', borderRadius: '12px' }}>
            ⚠️ {error}
          </div>
        )}

        {currentStep === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
            <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} style={{ padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: 'white' }} />
            <input placeholder="Full Name" value={fullName} onChange={e => setFullName(e.target.value)} style={{ padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: 'white' }} />
            <input placeholder="Phone (optional)" value={phone} onChange={e => setPhone(e.target.value)} style={{ padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: 'white' }} />
          </div>
        )}

        {currentStep === 2 && (
          <div style={{ display: 'grid', gap: '12px', marginBottom: '32px' }}>
            {exams.map((exam) => (
              <button
                key={exam.id}
                onClick={() => setSelectedExamId(exam.id)}
                style={{
                  padding: '20px', border: selectedExamId === exam.id ? '2px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.1)',
                  backgroundColor: selectedExamId === exam.id ? 'rgba(59,130,246,0.08)' : 'rgba(255,255,255,0.02)',
                  borderRadius: '16px', cursor: 'pointer', textAlign: 'left', color: 'white', display: 'flex', alignItems: 'center', gap: '16px'
                }}
              >
                <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: selectedExamId === exam.id ? 'none' : '2px solid rgba(255,255,255,0.3)', backgroundColor: selectedExamId === exam.id ? 'var(--accent-primary)' : 'transparent' }}>
                  {selectedExamId === exam.id && <span style={{ color: 'white', fontSize: '12px', paddingLeft: '5px' }}>✓</span>}
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>{exam.nameEn}</div>
                  <div style={{ fontSize: '0.85rem', color: 'gray' }}>{exam.code}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {currentStep === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
            <label style={{ color: 'white' }}>Daily Study Goal (Minutes)</label>
            <select value={dailyGoal} onChange={e => setDailyGoal(Number(e.target.value))} style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>
              <option value={15} style={{ color: 'black' }}>15 Minutes</option>
              <option value={30} style={{ color: 'black' }}>30 Minutes</option>
              <option value={60} style={{ color: 'black' }}>1 Hour</option>
              <option value={120} style={{ color: 'black' }}>2 Hours</option>
            </select>
          </div>
        )}

        <div style={{ display: 'flex', gap: '16px' }}>
          {currentStep > 1 && (
            <button onClick={() => setCurrentStep(c => c - 1)} style={{ padding: '14px 24px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '12px', color: 'white', border: 'none', cursor: 'pointer' }}>Back</button>
          )}
          <button
            onClick={handleNext}
            disabled={saving || (currentStep === 2 && !selectedExamId)}
            style={{ flex: 1, padding: '14px 24px', backgroundColor: 'var(--accent-primary)', borderRadius: '12px', color: 'white', fontWeight: 600, border: 'none', cursor: 'pointer' }}
          >
            {saving ? 'Saving...' : currentStep === 3 ? 'Complete Setup' : 'Continue →'}
          </button>
        </div>
      </div>
    </div>
  );
}
