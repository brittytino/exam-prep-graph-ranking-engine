'use client';

import React, {
  useEffect, useRef, useState, useCallback, useReducer
} from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Lock, AlertTriangle, RefreshCw } from 'lucide-react';

import { useAuth } from '@/providers/AuthProvider';
import { useDynamicWatermark } from '@/features/protected-viewer/useDynamicWatermark';
import { useMoiréOverlay } from '@/features/protected-viewer/useMoir\u00e9Overlay';
import { useScreenshotProtection } from '@/features/protected-viewer/useScreenshotProtection';
import { useRecordingProtection } from '@/features/protected-viewer/useRecordingProtection';
import { useTamperDetection } from '@/features/protected-viewer/useTamperDetection';
import { useSessionValidation } from '@/features/protected-viewer/useSessionValidation';
import type { WatermarkPayload, ViewerPolicy } from '@/features/protected-viewer/useProtectedViewer';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const PDFJSWORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';

interface ViewerState {
  sessionToken: string | null;
  expiresAt: string | null;
  watermarkPayload: WatermarkPayload | null;
  policy: ViewerPolicy | null;
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  errorCode: string | null;
  currentPage: number;
  totalPages: number;
  scale: number;
  isPageLoading: boolean;
  recordingSuspected: boolean;
}

type ViewerAction =
  | { type: 'SET_SESSION'; payload: Omit<ViewerState, 'currentPage' | 'totalPages' | 'scale' | 'isPageLoading' | 'recordingSuspected'> }
  | { type: 'SET_ERROR'; error: string; errorCode: string }
  | { type: 'SET_PAGE'; page: number }
  | { type: 'SET_TOTAL_PAGES'; total: number }
  | { type: 'SET_SCALE'; scale: number }
  | { type: 'SET_PAGE_LOADING'; loading: boolean }
  | { type: 'SET_RECORDING_SUSPECTED' };

function viewerReducer(state: ViewerState, action: ViewerAction): ViewerState {
  switch (action.type) {
    case 'SET_SESSION': return { ...state, ...action.payload };
    case 'SET_ERROR': return { ...state, isLoading: false, isReady: false, error: action.error, errorCode: action.errorCode };
    case 'SET_PAGE': return { ...state, currentPage: action.page, isPageLoading: true };
    case 'SET_TOTAL_PAGES': return { ...state, totalPages: action.total };
    case 'SET_SCALE': return { ...state, scale: action.scale };
    case 'SET_PAGE_LOADING': return { ...state, isPageLoading: action.loading };
    case 'SET_RECORDING_SUSPECTED': return { ...state, recordingSuspected: true };
    default: return state;
  }
}

interface ProtectedPDFViewerProps {
  materialId: string;
  title?: string;
  className?: string;
}

/**
 * Enterprise-grade protected PDF viewer.
 * 
 * Security features:
 * - Session-bound access (no raw URLs)
 * - Canvas rendering (no right-click save)
 * - Animated forensic watermark overlay
 * - Moiré anti-camera layer
 * - Screenshot detection + temporary blur
 * - Screen recording detection
 * - DevTools/automation tamper detection
 * - Session heartbeat + expiry modal
 * - Context menu disabled within viewer
 * - Text selection disabled
 * - Keyboard shortcuts (Ctrl+S, Ctrl+P) intercepted
 */
export function ProtectedPDFViewer({ materialId, title, className = '' }: ProtectedPDFViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const watermarkCanvasRef = useRef<HTMLCanvasElement>(null);
  const pdfDocRef = useRef<unknown>(null);
  const renderTaskRef = useRef<{ cancel?: () => void } | null>(null);
  const mountedRef = useRef(true);

  const [state, dispatch] = useReducer(viewerReducer, {
    sessionToken: null, expiresAt: null, watermarkPayload: null, policy: null,
    isReady: false, isLoading: true, error: null, errorCode: null,
    currentPage: 1, totalPages: 0, scale: 1.2, isPageLoading: false, recordingSuspected: false,
  });

  // ─── Protection Hooks ───────────────────────────────────────────────────────

  const watermark = useDynamicWatermark(
    state.watermarkPayload,
    state.policy?.watermarkEnabled ?? true
  );

  const moire = useMoiréOverlay(
    state.policy?.moireEnabled ?? true,
    state.policy?.securityLevel ?? 1
  );

  useScreenshotProtection({
    sessionToken: state.sessionToken,
    enabled: !!(state.isReady && state.policy?.screenshotBlocking),
    containerRef,
  });

  useRecordingProtection({
    sessionToken: state.sessionToken,
    enabled: state.isReady,
    onRecordingDetected: () => dispatch({ type: 'SET_RECORDING_SUSPECTED' }),
  });

  useTamperDetection({
    sessionToken: state.sessionToken,
    enabled: state.isReady,
  });

  const { isValid: sessionValid } = useSessionValidation({
    sessionToken: state.sessionToken,
    enabled: state.isReady,
  });

  // ─── Session Creation ────────────────────────────────────────────────────────

  useEffect(() => {
    if (!materialId) return;
    mountedRef.current = true;

    const initSession = async () => {
      try {
        const deviceFingerprint = btoa([
          navigator.language,
          navigator.hardwareConcurrency,
          screen.colorDepth,
          `${screen.width}x${screen.height}`,
          Intl.DateTimeFormat().resolvedOptions().timeZone,
        ].join('|')).slice(0, 64);

        const res = await fetch(`${API_BASE}/api/protected-content/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ materialId, deviceFingerprint, userAgent: navigator.userAgent }),
        });

        if (!mountedRef.current) return;

        const data = await res.json();
        if (!res.ok) {
          dispatch({ type: 'SET_ERROR', error: data.error ?? 'Access denied', errorCode: data.code ?? 'ERROR' });
          return;
        }

        dispatch({
          type: 'SET_SESSION',
          payload: {
            sessionToken: data.sessionToken,
            expiresAt: data.expiresAt,
            watermarkPayload: data.watermarkPayload,
            policy: data.policy,
            isReady: true,
            isLoading: false,
            error: null,
            errorCode: null,
          },
        });
      } catch (err) {
        if (mountedRef.current) {
          dispatch({ type: 'SET_ERROR', error: 'Network error. Please try again.', errorCode: 'NETWORK_ERROR' });
        }
      }
    };

    initSession();

    return () => {
      mountedRef.current = false;
    };
  }, [materialId]);

  // ─── PDF Loading via Server Proxy ────────────────────────────────────────────

  useEffect(() => {
    if (!state.sessionToken || !state.isReady) return;

    const loadPdf = async () => {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJSWORKER;

      // Build the proxy URL — session token is the access key
      // Raw Cloudinary URL NEVER exposed to client
      const proxyUrl = `${API_BASE}/api/protected-content/chunk?token=${encodeURIComponent(state.sessionToken!)}&page=1`;

      // For multi-page PDFs we need to get the full PDF to determine page count
      // We fetch page=0 as the "manifest" (full PDF for page counting)
      const fullPdfUrl = `${API_BASE}/api/protected-content/chunk?token=${encodeURIComponent(state.sessionToken!)}&page=1&format=pdf`;

      try {
        const loadingTask = pdfjsLib.getDocument({
          url: proxyUrl,
          withCredentials: false,
          disableAutoFetch: true,
          disableStream: false,
        });

        const pdf = await loadingTask.promise;
        if (!mountedRef.current) return;

        pdfDocRef.current = pdf;
        dispatch({ type: 'SET_TOTAL_PAGES', total: pdf.numPages });

        await renderPage(pdf, 1, state.scale);
      } catch (err) {
        console.error('[ProtectedPDFViewer] PDF load error:', err);
        dispatch({ type: 'SET_ERROR', error: 'Failed to load material. Please try again.', errorCode: 'PDF_LOAD_ERROR' });
      }
    };

    loadPdf();
  }, [state.sessionToken, state.isReady]);

  // ─── Page Rendering ──────────────────────────────────────────────────────────

  const renderPage = useCallback(async (pdfDoc: unknown, pageNum: number, scale: number) => {
    if (!canvasRef.current || !pdfDoc) return;

    // Cancel any in-progress render
    if (renderTaskRef.current?.cancel) {
      renderTaskRef.current.cancel();
    }

    try {
      dispatch({ type: 'SET_PAGE_LOADING', loading: true });

      const pdfAny = pdfDoc as { getPage: (n: number) => Promise<unknown> };
      const page = await pdfAny.getPage(pageNum) as {
        getViewport: (opts: { scale: number }) => { width: number; height: number };
        render: (ctx: unknown) => { promise: Promise<void>; cancel: () => void };
      };
      const viewport = page.getViewport({ scale });

      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      // Also size the watermark canvas to match
      if (watermarkCanvasRef.current) {
        watermarkCanvasRef.current.width = viewport.width;
        watermarkCanvasRef.current.height = viewport.height;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const renderTask = page.render({ canvasContext: ctx, viewport });
      renderTaskRef.current = renderTask;

      await renderTask.promise;
      if (!mountedRef.current) return;

      dispatch({ type: 'SET_PAGE_LOADING', loading: false });
    } catch (err: unknown) {
      // Cancelled renders are expected — ignore them
      if (err instanceof Error && err.message !== 'Rendering cancelled') {
        console.error('[ProtectedPDFViewer] Render error:', err);
      }
      dispatch({ type: 'SET_PAGE_LOADING', loading: false });
    }
  }, []);

  // Re-render when page or scale changes
  useEffect(() => {
    if (pdfDocRef.current && state.isReady) {
      renderPage(pdfDocRef.current, state.currentPage, state.scale);
    }
  }, [state.currentPage, state.scale, state.isReady, renderPage]);

  // ─── Watermark Canvas Rendering ──────────────────────────────────────────────

  useEffect(() => {
    const canvas = watermarkCanvasRef.current;
    if (!canvas || !state.policy?.watermarkEnabled || !watermark.lines.length) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();

    // Apply rotation around the watermark zone center
    const x = parseFloat(watermark.zone.x) / 100 * canvas.width;
    const y = parseFloat(watermark.zone.y) / 100 * canvas.height;
    ctx.translate(x, y);
    ctx.rotate((watermark.rotation * Math.PI) / 180);

    ctx.globalAlpha = watermark.opacity;
    ctx.fillStyle = '#1a1a2e';
    ctx.font = `bold ${watermark.fontSize}px "Courier New", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    watermark.lines.forEach((line, i) => {
      ctx.fillText(line, 0, (i - watermark.lines.length / 2) * (watermark.fontSize + 3));
    });

    ctx.restore();
  }, [watermark, state.policy?.watermarkEnabled]);

  // ─── Context Menu Prevention ──────────────────────────────────────────────────

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    return false;
  }, []);

  const handleDragStart = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  // ─── Session Expiry ──────────────────────────────────────────────────────────

  if (!sessionValid && state.isReady) {
    return <SessionExpiredModal onReopen={() => window.location.reload()} />;
  }

  // ─── Error States ─────────────────────────────────────────────────────────────

  if (state.errorCode === 'SUBSCRIPTION_REQUIRED') {
    return <PaywallGate />;
  }

  if (state.errorCode === 'APP_ONLY') {
    return <AppOnlyGate />;
  }

  if (state.error) {
    return <ErrorState error={state.error} errorCode={state.errorCode} />;
  }

  // ─── Loading ──────────────────────────────────────────────────────────────────

  if (state.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-gray-50 rounded-2xl gap-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-gray-500">Preparing secure viewer…</p>
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col bg-gray-100 rounded-2xl overflow-hidden ${className}`}>

      {/* Security Banner */}
      <ViewerSecurityBanner />

      {/* Controls */}
      <ViewerControls
        currentPage={state.currentPage}
        totalPages={state.totalPages}
        scale={state.scale}
        isPageLoading={state.isPageLoading}
        onPrev={() => state.currentPage > 1 && dispatch({ type: 'SET_PAGE', page: state.currentPage - 1 })}
        onNext={() => state.currentPage < state.totalPages && dispatch({ type: 'SET_PAGE', page: state.currentPage + 1 })}
        onZoomIn={() => dispatch({ type: 'SET_SCALE', scale: Math.min(state.scale + 0.2, 3.0) })}
        onZoomOut={() => dispatch({ type: 'SET_SCALE', scale: Math.max(state.scale - 0.2, 0.5) })}
      />

      {/* Viewer Container */}
      <div
        ref={containerRef}
        className="relative flex-1 overflow-auto bg-gray-200"
        onContextMenu={handleContextMenu}
        onDragStart={handleDragStart}
        style={{
          userSelect: 'none',
          WebkitUserSelect: 'none',
          cursor: 'default',
          minHeight: '500px',
        }}
      >
        {/* PDF Canvas (the actual content) */}
        <div className="relative inline-block mx-auto block" style={{ margin: '20px auto', display: 'block', width: 'fit-content' }}>
          <canvas
            ref={canvasRef}
            className="block shadow-2xl"
            style={{
              display: 'block',
              maxWidth: '100%',
              imageRendering: 'crisp-edges',
            }}
          />

          {/* Forensic Watermark Canvas — positioned absolutely over PDF */}
          <canvas
            ref={watermarkCanvasRef}
            className="absolute inset-0 pointer-events-none"
            style={{
              position: 'absolute', top: 0, left: 0,
              width: '100%', height: '100%',
              pointerEvents: 'none',
              mixBlendMode: 'multiply',
            }}
          />

          {/* Moiré Anti-Camera Layer (SVG) */}
          {state.policy?.moireEnabled && (
            <MoiréLayer phase={moire.phase} phaseY={moire.phaseY} opacity={moire.opacity} />
          )}

          {/* Recording Suspected — Dense Watermark Warning */}
          {state.recordingSuspected && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `repeating-linear-gradient(
                  45deg,
                  transparent,
                  transparent 40px,
                  rgba(0,0,0,0.04) 40px,
                  rgba(0,0,0,0.04) 42px
                )`,
              }}
            />
          )}

          {/* Page Loading Overlay */}
          {state.isPageLoading && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center pointer-events-none">
              <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 border-t border-gray-100 px-4 py-2 flex items-center justify-between">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
          🔒 This session is forensically watermarked to your account
        </span>
        <span className="text-[10px] font-bold text-gray-400">
          Page {state.currentPage} of {state.totalPages || '…'}
        </span>
      </div>
    </div>
  );
}

// ─── Sub-Components ───────────────────────────────────────────────────────────

function ViewerSecurityBanner() {
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
      <Lock size={14} />
      <span className="text-xs font-bold">Protected Content</span>
      <span className="text-blue-200 text-[10px] font-medium ml-1">
        • DRM Protected • Forensically Watermarked • No Downloads
      </span>
    </div>
  );
}

function ViewerControls({
  currentPage, totalPages, scale, isPageLoading,
  onPrev, onNext, onZoomIn, onZoomOut
}: {
  currentPage: number; totalPages: number; scale: number; isPageLoading: boolean;
  onPrev: () => void; onNext: () => void; onZoomIn: () => void; onZoomOut: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-white border-b border-gray-100 shadow-sm">
      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          disabled={currentPage <= 1 || isPageLoading}
          className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 transition-all"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-xs font-bold text-gray-600 min-w-[80px] text-center">
          {currentPage} / {totalPages || '…'}
        </span>
        <button
          onClick={onNext}
          disabled={currentPage >= totalPages || isPageLoading}
          className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 transition-all"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={onZoomOut} className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-all">
          <ZoomOut size={16} />
        </button>
        <span className="text-xs font-bold text-gray-500 min-w-[44px] text-center">
          {Math.round(scale * 100)}%
        </span>
        <button onClick={onZoomIn} className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-all">
          <ZoomIn size={16} />
        </button>
      </div>
    </div>
  );
}

function MoiréLayer({ phase, phaseY, opacity }: { phase: number; phaseY: number; opacity: number }) {
  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      style={{
        position: 'absolute', top: 0, left: 0,
        width: '100%', height: '100%',
        opacity,
        willChange: 'transform',
        transform: `translate(${phase}px, ${phaseY}px)`,
      }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="moire-grid" x="0" y="0" width="12" height="12" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="12" y2="0" stroke="#000" strokeWidth="0.4" />
          <line x1="0" y1="0" x2="0" y2="12" stroke="#000" strokeWidth="0.4" />
        </pattern>
        <pattern id="moire-grid2" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
          <line x1="0" y1="4" x2="8" y2="4" stroke="#000" strokeWidth="0.3" opacity="0.5" />
        </pattern>
      </defs>
      <rect width="200%" height="200%" x="-50%" y="-50%" fill="url(#moire-grid)" />
      <rect width="200%" height="200%" x="-50%" y="-50%" fill="url(#moire-grid2)" />
    </svg>
  );
}

function SessionExpiredModal({ onReopen }: { onReopen: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-96 bg-gray-50 rounded-2xl gap-6 p-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-orange-100 flex items-center justify-center">
        <AlertTriangle size={32} className="text-orange-500" />
      </div>
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">Session Expired</h3>
        <p className="text-sm text-gray-500">Your viewing session has expired for security. Please re-open this material.</p>
      </div>
      <button
        onClick={onReopen}
        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
      >
        <RefreshCw size={16} /> Re-open Material
      </button>
    </div>
  );
}

function PaywallGate() {
  return (
    <div className="flex flex-col items-center justify-center h-96 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl gap-6 p-8 text-center border border-blue-100">
      <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center">
        <Lock size={32} className="text-white" />
      </div>
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">Premium Content</h3>
        <p className="text-sm text-gray-500">This material requires an active Qubra subscription to access.</p>
      </div>
      <a
        href="/user/payments"
        className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
      >
        View Plans
      </a>
    </div>
  );
}

function AppOnlyGate() {
  return (
    <div className="flex flex-col items-center justify-center h-96 bg-gray-50 rounded-2xl gap-6 p-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gray-200 flex items-center justify-center text-3xl">📱</div>
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">App Only</h3>
        <p className="text-sm text-gray-500">This content can only be accessed through the Qubra mobile app for maximum security.</p>
      </div>
      <a href="#" className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all">
        Download Qubra App
      </a>
    </div>
  );
}

function ErrorState({ error, errorCode }: { error: string; errorCode: string | null }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 bg-red-50 rounded-2xl gap-4 p-8 text-center border border-red-100">
      <AlertTriangle size={32} className="text-red-500" />
      <div>
        <p className="text-sm font-bold text-gray-800">{error}</p>
        {errorCode && <p className="text-[10px] text-gray-400 mt-1 font-mono">{errorCode}</p>}
      </div>
      <button
        onClick={() => window.location.reload()}
        className="px-6 py-2 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-all"
      >
        Retry
      </button>
    </div>
  );
}
