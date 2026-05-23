import { useEffect, useState } from 'react';

interface UseFullscreenGuardProps {
  onViolation: (type: 'fullscreen_exit') => void;
  isActive: boolean;
}

export function useFullscreenGuard({ onViolation, isActive }: UseFullscreenGuardProps) {
  const [isFullscreen, setIsFullscreen] = useState(true); // Assume true initially to avoid instant flash, but we'll enforce it

  const enterFullscreen = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.warn("Fullscreen request failed", err);
    }
  };

  useEffect(() => {
    if (!isActive) return;

    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isCurrentlyFullscreen);
      
      if (!isCurrentlyFullscreen) {
        onViolation('fullscreen_exit');
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    // Initial check
    if (!document.fullscreenElement) {
      setIsFullscreen(false);
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isActive, onViolation]);

  return { isFullscreen, enterFullscreen };
}
