import { useEffect } from 'react';
import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';
import { logger } from '@/lib/logger';

export function usePushNotifications() {
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      registerPushNotifications();
    }
  }, []);

  const registerPushNotifications = async () => {
    let permStatus = await PushNotifications.checkPermissions();

    if (permStatus.receive === 'prompt') {
      permStatus = await PushNotifications.requestPermissions();
    }

    if (permStatus.receive !== 'granted') {
      logger.warn('Push notifications permission not granted');
      return;
    }

    await PushNotifications.register();

    PushNotifications.addListener('registration', (token) => {
      logger.info({ token: token.value }, 'Push registration success');
      // Here you would typically send the token to your backend
    });

    PushNotifications.addListener('registrationError', (error: any) => {
      logger.error({ err: error }, 'Error on registration');
    });

    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      logger.info({ notification }, 'Push received');
    });

    PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
      logger.info({ notification }, 'Push action performed');
      // Handle deep linking or specific actions here
    });
  };
}
