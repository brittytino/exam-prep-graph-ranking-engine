import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { logger } from '@/lib/logger';

export function useNativeDownload() {
  const downloadFile = async (url: string, filename: string) => {
    if (Capacitor.isNativePlatform()) {
      try {
        const response = await fetch(url);
        const blob = await response.blob();
        const reader = new FileReader();
        
        return new Promise<void>((resolve, reject) => {
          reader.onloadend = async () => {
            try {
              const base64data = reader.result as string;
              // File API base64 string starts with data:type;base64,
              const base64 = base64data.split(',')[1];
              
              const savedFile = await Filesystem.writeFile({
                path: filename,
                data: base64,
                directory: Directory.Documents,
              });
              
              logger.info({ uri: savedFile.uri }, 'File saved');
              // Open file using Share sheet for native behavior
              await Share.share({
                title: 'Open File',
                url: savedFile.uri,
              });
              
              resolve();
            } catch (err) {
              logger.error({ err }, 'Error saving file');
              reject(err);
            }
          };
          reader.readAsDataURL(blob);
        });
      } catch (error) {
        logger.error({ err: error }, 'Error downloading file');
      }
    } else {
      // Fallback for web
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return { downloadFile };
}
