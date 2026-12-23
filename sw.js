/* ==========================================================================
   BCJJ.com — Progressive Web App Service Worker
   ========================================================================== */

const CACHE_NAME = 'bcjj-portal-v19';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=19',
  './firebase-contact.js?v=15',
  './app.js?v=22',
  './stats/',
  './stats/index.html',
  './stats/stats.css?v=3',
  './stats/stats.js?v=7',
  './manifest.webmanifest?v=2',
  './assets/favicon.svg?v=8',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-512-maskable.png',
  './assets/icons/joe-beyer-resume.jpg?v=4',
  './assets/icons/hi-marine-invoicing.png',
  './assets/icons/jason-pratt-music.png',
  './assets/icons/starry-fables.png',
  './assets/icons/spirit-animal-detector.png?v=2',
  './assets/icons/history-daily.png',
  './assets/icons/citizenship-daily.png',
  './assets/icons/joes-races.png',
  './assets/icons/market-metric.svg',
  './assets/icons/vessel-tracker-auto.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for static image/icon assets
  if (request.destination === 'image') {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
    return;
  }

  // Network-first with cache fallback for HTML, CSS, JS, and manifest
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => cached || caches.match('./index.html'))
      )
  );
});
