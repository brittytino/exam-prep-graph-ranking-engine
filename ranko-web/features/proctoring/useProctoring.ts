import { useState, useCallback, useRef, useEffect } from 'react';
import { useExamHeartbeat } from './useExamHeartbeat';
import { useFullscreenGuard } from './useFullscreenGuard';
import { useVisibilityMonitor } from './useVisibilityMonitor';
import { useClipboardMonitor } from './useClipboardMonitor';
import { useDevtoolsDetection } from './useDevtoolsDetection';
import { fetchApi } from '@/lib/api/client';
import { z } from 'zod';

export type ProctoringState = {
  isActive: boolean;
  isTerminated: boolean;
  terminationReason: string | null;
  warningCount: number;
  showWarningModal: boolean;
  currentWarningReason: string | null;
  showBlackout: boolean;
  showFocusLost: boolean;
};

export function useProctoring(sessionId: string) {
  const [state, setState] = useState<ProctoringState>({
    isActive: true,
    isTerminated: false,
    terminationReason: null,
    warningCount: 0,
    showWarningModal: false,
    currentWarningReason: null,
    showBlackout: false,
    showFocusLost: false,
  });

  // Unique tab fingerprint
  const fingerprintRef = useRef(Math.random().toString(36).substring(2, 15));
  const blackoutTimer = useRef<NodeJS.Timeout | null>(null);
  
  // Keep track of recent violations to debounce
  const lastViolationTime = useRef<number>(0);

  const terminate = useCallback((reason: string) => {
    setState(s => ({
      ...s,
      isActive: false,
      isTerminated: true,
      terminationReason: reason,
      showWarningModal: false,
      showFocusLost: false,
      showBlackout: false,
    }));
  }, []);

  const handleCommandReceived = useCallback((command: any) => {
    if (command.type === 'FORCE_TERMINATE') {
      terminate(command.reason || 'Server requested termination');
    } else if (command.type === 'DUPLICATE_SESSION_LOGOUT') {
      if (command.allowedFingerprint !== fingerprintRef.current) {
        terminate('You have opened this exam in another tab. This session is locked.');
      }
    }
  }, [terminate]);

  useExamHeartbeat({
    sessionId,
    tabFingerprint: fingerprintRef.current,
    onCommandReceived: handleCommandReceived
  });

  const reportViolation = useCallback(async (type: string, metadata?: any) => {
    if (!state.isActive) return;

    // Debounce rapid identical violations
    const now = Date.now();
    if (now - lastViolationTime.current < 1000) return;
    lastViolationTime.current = now;

    // Handle non-counting low severity locally for instant UI response
    if (['right_click', 'double_click', 'select_all'].includes(type)) {
      setState(s => ({ ...s, showBlackout: true }));
      if (blackoutTimer.current) clearTimeout(blackoutTimer.current);
      blackoutTimer.current = setTimeout(() => {
        setState(s => ({ ...s, showBlackout: false }));
      }, 3000);
      
      // We still report it, but without blocking the user
    } else if (['tab_switch', 'window_blur'].includes(type)) {
      setState(s => ({ ...s, showFocusLost: true, currentWarningReason: "You navigated away from the exam window." }));
    } else if (type === 'fullscreen_exit') {
      // Fullscreen handled by its own modal in useFullscreenGuard UI
      setState(s => ({ ...s, currentWarningReason: "You exited fullscreen mode." }));
    } else {
      setState(s => ({ ...s, showWarningModal: true, currentWarningReason: `Proctoring Violation: ${type}` }));
    }

    try {
      const response = await fetchApi('/api/integrity/violation', z.any(), {
        method: 'POST',
        body: JSON.stringify({ sessionId, violationType: type, metadata }),
      });
      
      if (response && response.status === 'warned') {
        setState(s => ({ ...s, warningCount: response.warningCount }));
      } else if (response && response.status === 'terminated') {
        terminate('You have exceeded the maximum number of warnings.');
      }
    } catch (e: any) {
      console.error('Failed to report violation', e);
      if (e.status === 403) {
        terminate('Your session has been terminated by the server.');
      }
    }
  }, [sessionId, state.isActive, terminate]);

  const { isFullscreen, enterFullscreen } = useFullscreenGuard({ onViolation: reportViolation, isActive: state.isActive });
  useVisibilityMonitor({ onViolation: reportViolation, isActive: state.isActive });
  useClipboardMonitor({ onViolation: reportViolation, isActive: state.isActive });
  useDevtoolsDetection({ onViolation: reportViolation, isActive: state.isActive });

  const acknowledgeWarning = () => {
    setState(s => ({ ...s, showWarningModal: false, showFocusLost: false, currentWarningReason: null }));
  };

  return {
    state,
    isFullscreen,
    enterFullscreen,
    acknowledgeWarning,
  };
}
