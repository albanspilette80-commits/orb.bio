import { useCallback, useRef, useState } from 'react';

export function useToast() {
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number>(0);

  const triggerToast = useCallback((message: string) => {
    setToast(message);
    if (typeof window !== 'undefined') {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
    }
  }, []);

  return {
    toast,
    triggerToast,
  };
}

export type ShowToast = ReturnType<typeof useToast>['triggerToast'];
