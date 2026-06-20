'use client';

import { useEffect } from 'react';

/**
 * Registers the service worker on mount.
 * Runs only in production (or when SW is supported).
 * On update, prompts the user to refresh.
 */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        });
        console.log('[SW] Registered:', registration.scope);

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (
              newWorker.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              const ok = window.confirm(
                '有新版本可用，要立即刷新吗？'
              );
              if (ok) {
                window.location.reload();
              }
            }
          });
        });
      } catch (err) {
        console.error('[SW] Registration failed:', err);
      }
    };

    register();
  }, []);

  return null;
}
