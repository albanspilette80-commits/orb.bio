import { useEffect, useState } from 'react';
import { useUi } from '../../lib/i18n/useUi';
import { localStore, storageKeys } from '../../lib/storage';
import type { ShowToast } from '../shell/useToast';

interface PwaInstallParams {
  triggerToast: ShowToast;
}

export function usePwaInstall({ triggerToast }: PwaInstallParams) {
  const ui = useUi();
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<{
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  } | null>(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);
  const [showPwaGuide, setShowPwaGuide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const standaloneMedia = window.matchMedia('(display-mode: standalone)');
    const navStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    const savedInstalled = localStore.get(storageKeys.pwaInstalled) === '1';
    if (standaloneMedia.matches || navStandalone || savedInstalled) {
      setIsPwaInstalled(true);
      if (standaloneMedia.matches || navStandalone) {
        localStore.set(storageKeys.pwaInstalled, '1');
      }
    }
    const navRelated = navigator as Navigator & { getInstalledRelatedApps?: () => Promise<unknown[]> };
    if (typeof navRelated.getInstalledRelatedApps === 'function') {
      navRelated.getInstalledRelatedApps().then((apps) => {
        if (Array.isArray(apps) && apps.length > 0) {
          setIsPwaInstalled(true);
          localStore.set(storageKeys.pwaInstalled, '1');
        }
      }).catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setIsPwaInstalled(false);
      localStore.remove(storageKeys.pwaInstalled);
      setDeferredInstallPrompt(
        e as unknown as {
          prompt: () => Promise<void>;
          userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
        }
      );
    };
    const onAppInstalled = () => {
      setIsPwaInstalled(true);
      localStore.set(storageKeys.pwaInstalled, '1');
      setDeferredInstallPrompt(null);
      setShowPwaGuide(false);
      triggerToast(ui.appInstalled);
    };
    const onDisplayModeChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        setIsPwaInstalled(true);
        localStore.set(storageKeys.pwaInstalled, '1');
      }
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    standaloneMedia.addEventListener?.('change', onDisplayModeChange);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      standaloneMedia.removeEventListener?.('change', onDisplayModeChange);
    };
  }, [triggerToast, ui]);

  const handleInstallPwaClick = async () => {
    if (isPwaInstalled) return;
    if (deferredInstallPrompt) {
      try {
        await deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setIsPwaInstalled(true);
          setDeferredInstallPrompt(null);
        }
      } catch {
        setShowPwaGuide((v) => !v);
      }
    } else {
      setShowPwaGuide((v) => !v);
    }
  };

  return {
    isPwaInstalled,
    showPwaGuide,
    handleInstallPwaClick,
  };
}

export type PwaInstallState = ReturnType<typeof usePwaInstall>;
