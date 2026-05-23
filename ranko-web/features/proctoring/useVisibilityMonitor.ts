import { useEffect, useRef } from 'react';

interface UseVisibilityMonitorProps {
  onViolation: (type: 'tab_switch' | 'window_blur', metadata?: any) => void;
  isActive: boolean;
}

export function useVisibilityMonitor({ onViolation, isActive }: UseVisibilityMonitorProps) {
  const isBlurred = useRef(false);

  useEffect(() => {
    if (!isActive) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        onViolation('tab_switch');
      }
    };

    const handleBlur = () => {
      isBlurred.current = true;
      // Delay to check if it's a real blur or just an iframe interaction
      setTimeout(() => {
        if (isBlurred.current && !document.hidden) {
          onViolation('window_blur');
        }
      }, 200);
    };

    const handleFocus = () => {
      isBlurred.current = false;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isActive, onViolation]);
}
