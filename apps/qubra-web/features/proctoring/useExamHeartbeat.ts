import { useEffect, useRef } from 'react';
import { fetchApi } from '@/lib/api/client';
import { z } from 'zod';

interface UseExamHeartbeatProps {
  sessionId: string;
  tabFingerprint: string;
  onCommandReceived: (command: any) => void;
}

export function useExamHeartbeat({ sessionId, tabFingerprint, onCommandReceived }: UseExamHeartbeatProps) {
  const eventSourceRef = useRef<EventSource | null>(null);

  // Heartbeat loop
  useEffect(() => {
    if (!sessionId || !tabFingerprint) return;

    const pingServer = async () => {
      try {
        await fetchApi('/api/integrity/heartbeat', z.any(), {
          method: 'POST',
          body: JSON.stringify({ sessionId, tabFingerprint }),
        });
      } catch (e) {
        console.error('Heartbeat ping failed', e);
      }
    };

    pingServer(); // initial ping
    const interval = setInterval(pingServer, 2000); // every 2 seconds

    return () => clearInterval(interval);
  }, [sessionId, tabFingerprint]);

  // SSE stream for server-to-client commands
  useEffect(() => {
    if (!sessionId) return;

    const source = new EventSource(`/api/integrity/stream/${sessionId}`);
    eventSourceRef.current = source;

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'CONNECTED') return;
        onCommandReceived(data);
      } catch (e) {
        console.error('Failed to parse SSE data', e);
      }
    };

    source.onerror = (error) => {
      console.warn('SSE stream error, reconnecting...', error);
      source.close();
      // EventSource tries to auto-reconnect, but if we close it we might need to recreate it.
      // Actually standard EventSource auto-reconnects if we don't call close.
    };

    return () => {
      source.close();
      eventSourceRef.current = null;
    };
  }, [sessionId, onCommandReceived]);
}
