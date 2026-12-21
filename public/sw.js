const CACHE_NAME = '__CACHE_NAME__';
const PRECACHE_URLS = __PRECACHE_URLS__;

async function putCleanResponse(cache, key, response) {
  if (!response || !response.ok) return;
  if (response.redirected) {
    const body = await response.blob();
    const clean = new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
    await cache.put(key, clean);
  } else {
    await cache.put(key, response.clone());
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        await Promise.all(
          PRECACHE_URLS.map(async (url) => {
            try {
              const res = await fetch(url, { cache: 'reload' });
              await putCleanResponse(cache, url, res);
            } catch {
              // Skip individual transient errors
            }
          }),
        );
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFonts =
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com';

  // App shell navigation: quick network-first with instant cache fallback (airplane mode & flaky gym Wi-Fi)
  if (request.mode === 'navigate' && isSameOrigin) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        try {
          const response = await fetch(request, { signal: controller.signal });
          clearTimeout(timer);
          if (response && response.ok) {
            await putCleanResponse(cache, '/', response);
          }
          return response;
        } catch {
          clearTimeout(timer);
          const cached =
            (await cache.match('/', { ignoreSearch: true })) ||
            (await caches.match('/', { ignoreSearch: true }));
          if (cached) return cached;
          return new Response('Offline — please reconnect once to cache IronNote.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }
      })(),
    );
    return;
  }

  if (!isSameOrigin && !isGoogleFonts) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then(async (response) => {
          if (response.ok || response.type === 'opaque') {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => new Response('', { status: 504, statusText: 'Offline' }));
    }),
  );
});
