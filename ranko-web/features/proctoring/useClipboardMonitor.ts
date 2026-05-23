import { useEffect } from 'react';

interface UseClipboardMonitorProps {
  onViolation: (type: 'copy_paste' | 'right_click' | 'double_click' | 'select_all') => void;
  isActive: boolean;
}

export function useClipboardMonitor({ onViolation, isActive }: UseClipboardMonitorProps) {
  useEffect(() => {
    if (!isActive) return;

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      onViolation('copy_paste');
    };

    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
      onViolation('copy_paste');
    };

    const handleCut = (e: ClipboardEvent) => {
      e.preventDefault();
      onViolation('copy_paste');
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      onViolation('right_click');
    };

    const handleDoubleClick = (e: MouseEvent) => {
      e.preventDefault();
      onViolation('double_click');
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        onViolation('select_all');
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'v' || e.key === 'x')) {
        // Handled by copy/paste events usually, but good fallback
      }
    };

    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleSelectStart = (e: Event) => {
      const target = e.target as HTMLElement;
      // Allow selection inside inputs/textareas if needed, otherwise block
      if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
        e.preventDefault();
      }
    };

    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('cut', handleCut);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dblclick', handleDoubleClick);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('selectstart', handleSelectStart);

    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('cut', handleCut);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dblclick', handleDoubleClick);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('selectstart', handleSelectStart);
    };
  }, [isActive, onViolation]);
}
