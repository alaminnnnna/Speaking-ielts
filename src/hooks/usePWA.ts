import { useCallback, useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useSettings } from '../store/useSettings';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const OFFLINE_WARM_ROUTES = [
  '/',
  '/speaking',
  '/speaking/part-1',
  '/speaking/part-2',
  '/speaking/part-3',
  '/speaking/mock-test',
  '/vocabulary',
  '/progress',
  '/guide',
  '/search',
  '/offline',
  '/manifest.webmanifest',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
];

export function usePWA() {
  const setOfflineReadyAt = useSettings((s) => s.setOfflineReadyAt);
  const offlineReadyAt = useSettings((s) => s.offlineReadyAt);
  const installPromptDismissed = useSettings((s) => s.installPromptDismissed);
  const dismissInstallPrompt = useSettings((s) => s.dismissInstallPrompt);

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [cachingProgress, setCachingProgress] = useState<number | null>(null);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      if (r) {
        setOfflineReadyAt(Date.now());
      }
    },
    onRegisterError() {
      // Safe fallback when SW is disabled in restricted browser context
    },
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(iosDevice);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const installApp = useCallback(async () => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        return true;
      }
    } catch {
      // Ignore aborted prompt
    }
    return false;
  }, [deferredPrompt]);

  const applyUpdate = useCallback(async () => {
    await updateServiceWorker(true);
    setNeedRefresh(false);
  }, [updateServiceWorker, setNeedRefresh]);

  const dismissUpdate = useCallback(() => {
    setNeedRefresh(false);
  }, [setNeedRefresh]);

  const downloadForOffline = useCallback(async () => {
    if (typeof window === 'undefined') return;
    setCachingProgress(5);
    const total = OFFLINE_WARM_ROUTES.length;
    try {
      const cache = 'caches' in window ? await window.caches.open('alaminnna-pages-v2') : null;
      for (let i = 0; i < total; i++) {
        const route = OFFLINE_WARM_ROUTES[i];
        try {
          const res = await fetch(route, { cache: 'reload' });
          if (cache && res.ok) {
            await cache.put(route, res.clone());
          }
        } catch {
          // Skip unreachable routes cleanly
        }
        setCachingProgress(Math.round(((i + 1) / total) * 100));
      }
      setOfflineReadyAt(Date.now());
    } finally {
      window.setTimeout(() => setCachingProgress(null), 500);
    }
  }, [setOfflineReadyAt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    installPromptDismissed,
    dismissInstallPrompt,
    installApp,
    needRefresh,
    applyUpdate,
    dismissUpdate,
    offlineReady: offlineReady || Boolean(offlineReadyAt),
    offlineReadyAt,
    cachingProgress,
    downloadForOffline,
  };
}
