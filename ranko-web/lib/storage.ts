import { SecureStoragePlugin } from 'capacitor-secure-storage-plugin';
import Cookies from 'js-cookie';

const isMobile = typeof window !== 'undefined' && process.env.NEXT_PUBLIC_IS_MOBILE === "true";

export const Storage = {
  async get(key: string): Promise<string | null> {
    if (isMobile) {
      try {
        const result = await SecureStoragePlugin.get({ key });
        return result.value;
      } catch {
        return null; // Key might not exist
      }
    } else {
      return Cookies.get(key) || null;
    }
  },

  async set(key: string, value: string): Promise<void> {
    if (isMobile) {
      await SecureStoragePlugin.set({ key, value });
    } else {
      Cookies.set(key, value, { expires: 7, path: '/' });
    }
  },

  async remove(key: string): Promise<void> {
    if (isMobile) {
      await SecureStoragePlugin.remove({ key });
    } else {
      Cookies.remove(key, { path: '/' });
    }
  },
};
