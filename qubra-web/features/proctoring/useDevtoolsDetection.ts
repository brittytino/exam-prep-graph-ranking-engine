import { useEffect } from 'react';

interface UseDevtoolsDetectionProps {
  onViolation: (type: 'devtools_keyboard' | 'devtools_size' | 'screenshot_attempt') => void;
  isActive: boolean;
}

export function useDevtoolsDetection({ onViolation, isActive }: UseDevtoolsDetectionProps) {
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // F12
      if (e.key === 'F12' || e.code === 'F12') {
        e.preventDefault();
        onViolation('devtools_keyboard');
      }
      
      // Ctrl+Shift+I / J / C / K
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['I', 'J', 'C', 'K', 'i', 'j', 'c', 'k'].includes(e.key)) {
        e.preventDefault();
        onViolation('devtools_keyboard');
      }

      // PrintScreen / Screenshot combos
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen') {
        e.preventDefault();
        clearClipboard();
        onViolation('screenshot_attempt');
      }
      
      // Windows Snipping Tool (Meta+Shift+S)
      if (e.metaKey && e.shiftKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        clearClipboard();
        onViolation('screenshot_attempt');
      }

      // Windows Game Bar (Meta+G)
      if (e.metaKey && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault();
        clearClipboard();
        onViolation('screenshot_attempt');
      }
    };

    const clearClipboard = async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText('');
        }
      } catch (err) {
        // Ignore
      }
    };

    // Size detection for docked DevTools
    const checkDevToolsSize = () => {
      const widthDiff = window.outerWidth - window.innerWidth;
      const heightDiff = window.outerHeight - window.innerHeight;
      
      // Typical browser chrome takes some space, but docked devtools usually takes > 160px
      if (widthDiff > 160 || heightDiff > 160) {
        onViolation('devtools_size');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const interval = setInterval(checkDevToolsSize, 2000);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      clearInterval(interval);
    };
  }, [isActive, onViolation]);
}
