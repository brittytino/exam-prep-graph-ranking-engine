import { useEffect } from 'react';
import { App, URLOpenListenerEvent } from '@capacitor/app';
import { useRouter } from 'next/navigation';

export function useDeepLinks() {
  const router = useRouter();

  useEffect(() => {
    const initDeepLinks = async () => {
      App.addListener('appUrlOpen', (event: URLOpenListenerEvent) => {
        // Example url: qubra://app/test/123
        const url = new URL(event.url);
        
        // Convert deep link path to web app route
        // Assuming your scheme is qubra:// and host is app
        if (url.protocol === 'qubra:' || url.host === 'app') {
          const path = url.pathname;
          // You may want to map specific paths to Next.js routes
          router.push(path);
        }
      });
    };

    initDeepLinks();

    return () => {
      App.removeAllListeners();
    };
  }, [router]);
}
