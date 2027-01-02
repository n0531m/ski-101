const CACHE_NAME = 'ski101-offline-v27';
const CORE_ASSETS = [
  './',
  './index.html',
  './vendor/js-api-loader/index.js',
  './styles.css?v=27',
  './manifest.json',
  './assets/icon.svg',
  './js/core.js?v=27',
  './js/physics.js?v=27',
  './js/prep-safety.js?v=27',
  './js/hakuba.js?v=27',
  './js/hakuba-area.js?v=27',
  './js/annotator.js?v=27',
  './assets/illustrations/com-ideal-sprite.webp',
  './assets/illustrations/com-backseat-sprite.webp',
  './assets/illustrations/com-inside-sprite.webp',
  './assets/illustrations/wedge-top-sprite.webp',
  './assets/illustrations/carving-arc-sprite.webp',
  './assets/illustrations/pole-flat-sprite.webp',
  './assets/illustrations/pole-flat-reach-sprite.webp',
  './assets/illustrations/pole-strap-sprite.webp',
  './assets/illustrations/pole-turn-prep-sprite.webp',
  './assets/illustrations/pole-turn-plant-sprite.webp',
  './assets/illustrations/pole-standup-sprite.webp',
  './assets/illustrations/pole-lift-bundle-sprite.webp',
  './assets/illustrations/pole-free-sprite.webp',
  './assets/illustrations/pole-pov-grip-sprite.webp',
  './assets/illustrations/pole-pov-standup-sprite.webp',
  './assets/illustrations/pole-pov-lift-sprite.webp',
  './assets/illustrations/pole-pov-free-sprite.webp',
  './assets/illustrations/ski-carry-bundle-sprite.webp',
  './assets/illustrations/ski-carry-shoulder-sprite.webp',
  './assets/illustrations/ski-carry-vertical-sprite.webp',
  './assets/illustrations/ski-carry-place-sprite.webp',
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

  // Network-first (revalidating HTTP cache) for HTML/CSS/JS so updates appear immediately without HTML/JS skew
  event.respondWith(
    fetch(req.url, { cache: 'no-cache' })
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
