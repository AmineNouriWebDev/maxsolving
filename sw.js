/* =========================================================
   MaxSolving — Service Worker PWA
   Stratégies :
   - navigations : réseau d'abord, cache ensuite, page hors-ligne en secours
   - assets statiques : cache d'abord + revalidation en arrière-plan
   - images : cache d'abord avec mise à jour silencieuse
   - jamais de cache pour les webhooks / API / formulaires
   ========================================================= */

const VERSION = '2026.12.04';
const STATIC_CACHE = `maxsolving-static-${VERSION}`;
const PAGES_CACHE = `maxsolving-pages-${VERSION}`;
const IMAGE_CACHE = `maxsolving-images-${VERSION}`;

const PRECACHE = [
  '/',
  '/offline.html',
  '/site.webmanifest',
  '/css/pages.css',
  '/css/style.css',
  '/js/pwa.js',
  '/js/site-ui.js',
  '/img/logo2.png',
  '/img/android-chrome-192x192.png',
  '/img/android-chrome-512x512.png',
  '/img/apple-touch-icon.png',
  '/favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      await Promise.allSettled(PRECACHE.map((url) => cache.add(url)));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('maxsolving-') && !key.endsWith(VERSION))
          .map((key) => caches.delete(key))
      );

      if (self.registration.navigationPreload) {
        try {
          await self.registration.navigationPreload.enable();
        } catch (error) {
          /* non bloquant */
        }
      }

      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function isCacheable(response) {
  return (
    response &&
    response.status === 200 &&
    (response.type === 'basic' || response.type === 'default')
  );
}

async function networkFirstNavigation(event) {
  const cache = await caches.open(PAGES_CACHE);

  try {
    const preload = await event.preloadResponse;
    const response = preload || (await fetch(event.request));
    if (isCacheable(response)) {
      cache.put(event.request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(event.request);
    if (cached) return cached;

    const offline = await caches.match('/offline.html');
    if (offline) return offline;

    return new Response(
      '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Hors ligne</title><body style="background:#030014;color:#e8edf7;font-family:system-ui;padding:40px"><h1>Vous êtes hors ligne</h1><p>Reconnectez-vous puis rechargez la page.</p></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function cacheFirstWithRefresh(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const network = fetch(request)
    .then((response) => {
      if (isCacheable(response)) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);

  if (cached) return cached;

  const response = await network;
  if (response) return response;

  return new Response('', { status: 504, statusText: 'Hors ligne' });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  /* Ne jamais intercepter les formulaires, webhooks, API ou analytics. */
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith('/webhook') ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/n8n') ||
    url.pathname.startsWith('/.well-known')
  ) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(event));
    return;
  }

  const isImage = /\.(?:png|jpe?g|webp|avif|gif|svg|ico)$/i.test(url.pathname);
  const isAsset = /\.(?:css|js|mjs|json|xml|txt|webmanifest|woff2?|ttf|otf)$/i.test(url.pathname);

  if (isImage) {
    event.respondWith(cacheFirstWithRefresh(request, IMAGE_CACHE));
    return;
  }

  if (isAsset) {
    event.respondWith(cacheFirstWithRefresh(request, STATIC_CACHE));
  }
});
