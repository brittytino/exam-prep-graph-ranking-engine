import { useEffect, useState } from 'react';
import { App, AppState } from '@capacitor/app';
import { PrivacyScreen } from '@capacitor/privacy-screen';
import { Capacitor } from '@capacitor/core';

export function useExamSafety(isActive: boolean) {
  const [violations, setViolations] = useState<string[]>([]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform() || !isActive) return;

    // Enable Privacy Screen to prevent screenshots and screen recording
    PrivacyScreen.enable();

    // Monitor app state changes (e.g., minimizing app)
    const listener = App.addListener('appStateChange', (state: AppState) => {
      if (!state.isActive) {
        setViolations((prev) => [...prev, 'App was minimized or sent to background']);
        // Here you could automatically submit the exam or warn the user
        console.warn('Exam Safety Violation: App minimized');
      }
    });

    return () => {
      PrivacyScreen.disable();
      listener.then(l => l.remove());
    };
  }, [isActive]);

  return { violations, clearViolations: () => setViolations([]) };
}
