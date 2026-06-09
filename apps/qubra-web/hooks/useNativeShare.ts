import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';

export function useNativeShare() {
  const share = async (title: string, text: string, url: string, dialogTitle: string = 'Share') => {
    if (Capacitor.isNativePlatform()) {
      try {
        await Share.share({
          title,
          text,
          url,
          dialogTitle,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      if (navigator.share) {
        await navigator.share({ title, text, url });
      } else {
        console.warn('Share API not supported on this platform');
      }
    }
  };

  return { share };
}
