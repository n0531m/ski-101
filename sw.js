const CACHE_NAME = 'ski101-offline-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/icon.svg',
  './js/core.js',
  './js/physics.js',
  './js/prep-safety.js',
  './js/hakuba.js',
  './js/annotator.js',
  './assets/illustrations/com-ideal-sprite.webp',
  './assets/illustrations/com-backseat-sprite.webp',
  './assets/illustrations/com-inside-sprite.webp',
  './assets/illustrations/wedge-top-sprite.webp',
  './assets/illustrations/carving-arc-sprite.webp',
  './assets/illustrations/skidding-pivot.webp',
  './assets/illustrations/pole-flat-sprite.webp',
  './assets/illustrations/pole-flat-reach-sprite.webp',
  './assets/illustrations/doms-anatomy-sprite.webp',
  './assets/illustrations/hakuba47-map.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  const isMedia = /\.(webp|png|jpg|jpeg|svg|ico)$/i.test(url.pathname);
  if (isMedia) {
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(resp => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy));
          }
          return resp;
        });
      })
    );
    return;
  }

  // Network-first for HTML/CSS/JS so updates appear immediately, falling back to cache offline
  event.respondWith(
    fetch(req)
      .then(resp => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return resp;
      })
      .catch(() => caches.match(req).then(m => m || caches.match('./index.html')))
  );
});
