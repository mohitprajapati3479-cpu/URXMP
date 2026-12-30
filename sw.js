/* URXMP Service Worker — Revalidating Network-First with offline fallback */
const CACHE_NAME = 'urxmp-app-v4';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css?v=4',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/icons.js?v=4',
  './js/panchang.js?v=4',
  './js/calendar-engine.js?v=4',
  './js/db.js?v=4',
  './js/charts.js?v=4',
  './js/analytics.js?v=4',
  './js/mp-bookshelf-data.js?v=4',
  './js/reel-ideas-data.js?v=4',
  './js/views/home.js?v=4',
  './js/views/calendar.js?v=4',
  './js/views/habits.js?v=4',
  './js/views/journal.js?v=4',
  './js/views/journal-notion.js?v=4',
  './js/views/reels.js?v=4',
  './js/views/reel-ideas.js?v=4',
  './js/views/books.js?v=4',
  './js/views/progress.js?v=4',
  './js/views/settings.js?v=4',
  './js/app.js?v=4'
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

  // Always revalidate against origin so updates appear immediately on normal load
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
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
