// GTA 6 Heist Guide & Companion HUD - Service Worker
const CACHE_NAME = 'gta6-heist-cache-v45';
const PRECACHE_URLS = [
  '/',
  '/assets/style.min.css?v=20261217a',
  '/assets/css/gear-showcase.min.css?v=20261217e',
  '/assets/css/leonida-promo-engine.min.css?v=20261217i',
  '/assets/main.min.js?v=20261217a',
  '/assets/js/leonida-command-palette.min.js?v=20261217d',
  '/assets/js/leonida-promo-engine.min.js?v=20261217i',
  '/site-config.js?v=20261217a',
  '/assets/images/logo.webp',
  '/favicon.svg',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS).catch(() => {});
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  const isHtmlRequest =
    event.request.mode === 'navigate' ||
    (event.request.headers.get('accept') || '').includes('text/html') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('/') ||
    url.pathname === '/';

  // Network-first for HTML pages so new deploys show up immediately
  if (isHtmlRequest) {
    event.respondWith(
      fetch(event.request.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.redirected && networkResponse.url) {
            return Response.redirect(networkResponse.url, 302);
          }
          if (networkResponse && networkResponse.status === 200 && !networkResponse.redirected) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, clone);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          return caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) return cachedResponse;
            if (url.pathname === '/' || url.pathname === '/index.html') {
              return caches.match('/');
            }
            return caches.match(url.pathname + '.html');
          });
        })
    );
    return;
  }

  // Network-first with cache fallback for static assets
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && !networkResponse.redirected) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, clone);
          });
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
