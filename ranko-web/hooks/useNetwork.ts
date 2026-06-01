import { useState, useEffect } from 'react';
import { Network, ConnectionStatus } from '@capacitor/network';
import { logger } from '@/lib/logger';

export function useNetwork() {
  const [networkStatus, setNetworkStatus] = useState<ConnectionStatus | null>(null);

  useEffect(() => {
    let listener: any;
    
    const initNetwork = async () => {
      const status = await Network.getStatus();
      setNetworkStatus(status);

      listener = await Network.addListener('networkStatusChange', (status) => {
        setNetworkStatus(status);
        if (status.connected) {
          // Sync any offline actions
          logger.info('Network connected, sync offline actions if any');
        }
      });
    };

    initNetwork();

    return () => {
      if (listener) {
        listener.remove();
      }
    };
  }, []);

  return networkStatus;
}
