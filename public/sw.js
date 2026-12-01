/*
 * Offline support for slow or missing connections. Nothing is downloaded ahead of time (learners pay for data):
 * a file is kept only after the learner has used it once.
 *
 * - Pages: network first, so a new deploy is never held back. The last page seen is the offline fallback.
 * - /assets/*: names carry a content hash, so a cached copy is always right (cache first).
 * - /fonts, /pets: served from cache and refreshed in the background.
 * - Never touched: /api/*, /version.json (update check), /sw.js, audio (browsers fetch it in ranges), other origins.
 * Progress lives in localStorage, which this worker never reads or writes.
 *
 * Kill switch: replace this file with one that calls self.registration.unregister() and deletes the caches.
 */
const VERSION = 'v1';
const PAGES = `pw-pages-${VERSION}`;
const ASSETS = `pw-assets-${VERSION}`;
const MEDIA = `pw-media-${VERSION}`;
const KEEP = [PAGES, ASSETS, MEDIA];
const MAX_ENTRIES = { [ASSETS]: 160, [MEDIA]: 60 };

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('pw-') && !KEEP.includes(key)) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

async function trim(cacheName) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  const extra = keys.length - MAX_ENTRIES[cacheName];
  for (let i = 0; i < extra; i += 1) await cache.delete(keys[i]);
}

async function put(cacheName, request, response) {
  if (!response || response.status !== 200 || response.type !== 'basic') return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
  if (MAX_ENTRIES[cacheName]) await trim(cacheName);
}

async function networkFirstPage(request) {
  try {
    const response = await fetch(request);
    if (response.ok) await put(PAGES, '/', response.clone());
    return response;
  } catch {
    const cached = await caches.match('/', { cacheName: PAGES });
    return cached || Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { cacheName: ASSETS });
  if (cached) return cached;
  const response = await fetch(request);
  await put(ASSETS, request, response.clone());
  return response;
}

async function staleWhileRevalidate(event) {
  const cached = await caches.match(event.request, { cacheName: MEDIA });
  const refresh = fetch(event.request)
    .then(async (response) => {
      await put(MEDIA, event.request, response.clone());
      return response;
    })
    .catch(() => cached || Response.error());
  if (cached) {
    event.waitUntil(refresh.then(() => undefined));
    return cached;
  }
  return refresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;
  if (path.startsWith('/api/') || path === '/version.json' || path === '/sw.js' || path.startsWith('/audio/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request));
  } else if (path.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request));
  } else if (path.startsWith('/fonts/') || path.startsWith('/pets/')) {
    event.respondWith(staleWhileRevalidate(event));
  }
});
