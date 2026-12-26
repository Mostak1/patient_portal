const CACHE_NAME = 'awc-portal-v3';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/awc-favicon.png',
  '/logo_hr-1.webp',
];

// Install: pre-cache application shell assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate: purge stale caches from previous versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: smart network-first strategy with offline fallback
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // 1. Only handle http and https schemes (ignore chrome-extension://, moz-extension://, etc.)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return;
  }

  // 2. NEVER cache API requests (clinical records, bookings, authentication) or non-GET
  if (url.pathname.includes('/api/') || request.method !== 'GET') {
    return; // Pass through to network directly
  }

  // 2. Navigation requests (SPA page refresh / offline app shell)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => {
        // caches.match() returns a Promise (always truthy), so the old `||` never fell through.
        // Resolve to a real Response, or a plain offline message, so respondWith() never gets undefined.
        return caches.match('/index.html')
          .then((cached) => cached || caches.match('/'))
          .then((cached) => cached || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } }));
      })
    );
    return;
  }

  // 3. Static assets: Stale-while-revalidate for fast rendering
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Return cached response if offline
        return cachedResponse;
      });

      return cachedResponse || fetchPromise;
    })
  );
});
