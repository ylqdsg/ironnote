const CACHE_NAME = '__CACHE_NAME__';
const PRECACHE_URLS = __PRECACHE_URLS__;

async function putCleanResponse(cache, key, response) {
  if (!response || !response.ok) return;
  const headers = new Headers(response.headers);
  if (key === '/' && !headers.get('content-type')) {
    headers.set('content-type', 'text/html; charset=utf-8');
  }
  if (response.redirected) {
    const body = await response.blob();
    const clean = new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers,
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
              const res = await fetch(url);
              await putCleanResponse(cache, url, res);
            } catch {
              // Skip transient individual fetch errors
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

async function matchAny(cache, request, pathname) {
  const opts = { ignoreSearch: true, ignoreVary: true };
  return (
    (await cache.match(request, opts)) ||
    (await cache.match(pathname, opts)) ||
    (await caches.match(request, opts)) ||
    (await caches.match(pathname, opts))
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFonts =
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com';

  // Cache-first app shell navigation for instant launch on iOS Safari PWA / airplane mode
  if (request.mode === 'navigate' && isSameOrigin) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await matchAny(cache, '/', '/');

        const networkUpdate = fetch(request)
          .then(async (response) => {
            if (response && response.ok) {
              await putCleanResponse(cache, '/', response);
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkUpdate);
          return cached;
        }

        const live = await networkUpdate;
        if (live) return live;

        return new Response('Offline — please open once while online to cache IronNote.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      })(),
    );
    return;
  }

  if (!isSameOrigin && !isGoogleFonts) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await matchAny(cache, request, url.pathname);
      if (cached) return cached;

      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) {
          await putCleanResponse(cache, isSameOrigin ? url.pathname : request, response);
        }
        return response;
      } catch {
        return new Response('', { status: 504, statusText: 'Offline' });
      }
    })(),
  );
});
