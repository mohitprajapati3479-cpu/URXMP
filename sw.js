/* URXMP Service Worker — Network-First for local app shell, offline fallback */
const CACHE_NAME = 'urxmp-app-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/icons.js',
  './js/panchang.js',
  './js/calendar-engine.js',
  './js/db.js',
  './js/charts.js',
  './js/analytics.js',
  './js/mp-bookshelf-data.js',
  './js/reel-ideas-data.js',
  './js/views/home.js',
  './js/views/calendar.js',
  './js/views/habits.js',
  './js/views/journal.js',
  './js/views/reels.js',
  './js/views/reel-ideas.js',
  './js/views/books.js',
  './js/views/progress.js',
  './js/views/settings.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so updates always show immediately while staying offline-ready
  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
