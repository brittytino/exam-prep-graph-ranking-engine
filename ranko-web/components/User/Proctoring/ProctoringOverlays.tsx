import React from 'react';
import { ProctoringState } from '@/features/proctoring/useProctoring';
import { AlertTriangle, ShieldAlert, Monitor, Maximize } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProctoringOverlaysProps {
  state: ProctoringState;
  isFullscreen: boolean;
  enterFullscreen: () => void;
  acknowledgeWarning: () => void;
}

export function ProctoringOverlays({ state, isFullscreen, enterFullscreen, acknowledgeWarning }: ProctoringOverlaysProps) {
  const router = useRouter();

  if (state.isTerminated) {
    return (
      <div className="fixed inset-0 z-[9999] bg-red-900/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center">
          <ShieldAlert className="w-20 h-20 text-red-600 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-gray-900 mb-2">Exam Terminated</h2>
          <p className="text-gray-600 font-bold mb-6">{state.terminationReason}</p>
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm font-bold mb-8 text-left">
            Your session has been securely locked and submitted. Further entry is prohibited.
          </div>
          <button 
            onClick={() => router.push('/user/dashboard')}
            className="w-full py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (state.showBlackout) {
    return (
      <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center">
        <div className="text-red-500 font-black text-4xl tracking-widest animate-pulse">
          SCREEN NO PROCTORING
        </div>
      </div>
    );
  }

  if (!isFullscreen && state.isActive) {
    return (
      <div className="fixed inset-0 z-[9998] bg-blue-900/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center">
          <Maximize className="w-16 h-16 text-blue-600 mx-auto mb-6" />
          <h2 className="text-xl font-black text-gray-900 mb-2">Fullscreen Required</h2>
          <p className="text-gray-500 font-bold text-sm mb-8">
            You have exited fullscreen mode. This is a proctoring violation. Please return to fullscreen to continue your exam.
          </p>
          <button 
            onClick={enterFullscreen}
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <Maximize size={20} /> Re-enter Fullscreen
          </button>
        </div>
      </div>
    );
  }

  if (state.showWarningModal || state.showFocusLost) {
    return (
      <div className="fixed inset-0 z-[9999] bg-orange-900/90 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center border-t-8 border-orange-500">
          <AlertTriangle className="w-16 h-16 text-orange-500 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-gray-900 mb-2">Warning</h2>
          <p className="text-orange-600 font-bold mb-6">{state.currentWarningReason}</p>
          
          <div className="bg-gray-50 rounded-xl p-4 mb-8">
            <p className="text-sm text-gray-500 font-bold uppercase tracking-wider mb-1">Warnings</p>
            <p className="text-3xl font-black text-gray-900">{state.warningCount} <span className="text-gray-400 text-lg">/ 5</span></p>
          </div>

          <button 
            onClick={acknowledgeWarning}
            className="w-full py-4 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-600 transition-colors"
          >
            I Understand, Resume Exam
          </button>
        </div>
      </div>
    );
  }

  return null;
}
