export const PUBLIC_APP_URL = 'https://anwar99342.github.io/bpsc-tre4-english-prep/';

export function getShareableAppUrl(): string {
  if (typeof window === 'undefined') return PUBLIC_APP_URL;
  const { protocol, hostname, origin, pathname } = window.location;
  if (protocol === 'file:' || hostname === 'localhost' || hostname === '127.0.0.1') {
    return PUBLIC_APP_URL;
  }
  const cleanPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return `${origin}${cleanPath}`;
}

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function registerPwaServiceWorker(callbacks: {
  onCachedReady: () => void;
  onUpdateAvailable: (applyUpdate: () => void) => void;
}): () => void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return () => {};
  }
  if (window.location.protocol === 'file:') {
    return () => {};
  }

  let cancelled = false;
  let refreshing = false;
  const hadController = Boolean(navigator.serviceWorker.controller);

  const onControllerChange = () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    window.location.reload();
  };

  navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

  navigator.serviceWorker
    .register('./sw.js', { scope: './' })
    .then((reg) => {
      if (cancelled) return;
      reg.update().catch(() => {});
      if (reg.active) {
        callbacks.onCachedReady();
      }
      if (reg.waiting) {
        const waiting = reg.waiting;
        callbacks.onUpdateAvailable(() => waiting.postMessage({ type: 'SKIP_WAITING' }));
      }

      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              callbacks.onUpdateAvailable(() => worker.postMessage({ type: 'SKIP_WAITING' }));
            } else {
              callbacks.onCachedReady();
            }
          }
        });
      });
    })
    .catch(() => {
      // Service Worker unavailable in unsupported environment
    });

  return () => {
    cancelled = true;
    navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
  };
}
