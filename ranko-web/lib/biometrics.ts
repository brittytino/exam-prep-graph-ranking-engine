import { NativeBiometric } from '@capgo/capacitor-native-biometric';
import { Capacitor } from '@capacitor/core';

export const Biometrics = {
  isAvailable: async () => {
    if (!Capacitor.isNativePlatform()) return false;
    try {
      const result = await NativeBiometric.isAvailable();
      return result.isAvailable;
    } catch {
      return false;
    }
  },

  verifyIdentity: async (reason: string = 'Authenticate to access Ranko') => {
    if (!Capacitor.isNativePlatform()) return true; // Web fallback
    try {
      await NativeBiometric.verifyIdentity({
        reason,
        title: 'Authentication Required',
        subtitle: 'Please authenticate to continue',
        description: reason,
      });
      return true;
    } catch (error) {
      console.error('Biometric auth failed', error);
      return false;
    }
  }
};
