// Service Worker for にほんご PWA
// Strategy: strict separation — only cache /public/ static assets.
// _next/static/ (hashed JS/CSS) is NEVER cached — let the browser
// HTTP cache and Next.js client-side router handle those,
// otherwise stale hashed chunks cause ChunkLoadError after deploy.

const CACHE_NAME = 'jp-platform-v1';

// Only assets under /public/ — no hashed build artifacts
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/favicon.ico',
  '/icons/icon-16.png',
  '/icons/icon-32.png',
  '/icons/icon-72.png',
  '/icons/icon-96.png',
  '/icons/icon-128.png',
  '/icons/icon-144.png',
  '/icons/icon-152.png',
  '/icons/icon-180.png',
  '/icons/icon-192.png',
  '/icons/icon-384.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
];

// ─── Install ───────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// ─── Activate ───────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ─── Fetch ──────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. PASSTHROUGH — API routes (both ours and Jisho)
  if (url.pathname.startsWith('/api/') || url.hostname.includes('jisho.org')) {
    return;
  }

  // 2. PASSTHROUGH — Next.js hashed chunks (ChunkLoadError prevention)
  if (url.pathname.startsWith('/_next/static/')) {
    return;
  }

  // 3. NAVIGATION — Network First, offline fallback to cached /
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/'))
    );
    return;
  }

  // 4. STATIC — Cache First for public assets (icons, fonts, images)
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
