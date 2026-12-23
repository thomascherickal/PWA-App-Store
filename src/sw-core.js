/** Offline support for the store: the shell is cached, the catalog is fetched fresh when online. */
export const VERSION = 'pwa-store-v1';
export const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'styles/tokens.css',
  'styles/themes.css',
  'styles/base.css',
  'styles/components.css',
  'src/boot.js',
  'src/main.js',
  'src/app.js',
  'src/dom.js',
  'src/search.js',
  'src/state.js',
  'src/storage.js',
  'src/themes.js',
  'src/router.js',
  'src/shortcuts.js',
  'src/pwa.js',
  'src/install-steps.js',
  'src/data/load.js',
  'src/data/schema.js',
  'src/ui/badges.js',
  'src/ui/card.js',
  'src/ui/detail.js',
  'src/ui/grid.js',
  'src/ui/help.js',
  'src/ui/icon.js',
  'src/ui/theme-picker.js',
  'src/ui/toolbar.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'data/apps.json',
  'data/health.json',
];

/** Fresh from the network, falling back to the cache when offline. */
export async function networkFirst(request, caches, fetcher) {
  const cache = await caches.open(VERSION);
  try {
    const response = await fetcher(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request)) ?? Response.error();
  }
}

/** From the cache when present, refreshing it in the background. */
export async function staleWhileRevalidate(request, caches, fetcher) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(request);
  const refresh = fetcher(request)
    .then(async (response) => {
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached ?? Response.error());
  return cached ?? refresh;
}

/** Picks a strategy: only same-origin GETs are handled; data files go network-first. */
export function route(request, scopeOrigin) {
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scopeOrigin) return null;
  return url.pathname.includes('/data/') ? 'network' : 'cache';
}

/** Hooks the strategies into a service worker global. */
export function installWorker(sw) {
  const { caches } = sw;
  const fetcher = (req) => sw.fetch(req);
  sw.addEventListener('install', (event) =>
    event.waitUntil(
      caches
        .open(VERSION)
        .then((c) => c.addAll(SHELL))
        .then(() => sw.skipWaiting()),
    ),
  );
  sw.addEventListener('activate', (event) =>
    event.waitUntil(
      caches
        .keys()
        .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
        .then(() => sw.clients.claim()),
    ),
  );
  sw.addEventListener('fetch', (event) => {
    const kind = route(event.request, sw.location.origin);
    if (!kind) return;
    event.respondWith(kind === 'network' ? networkFirst(event.request, caches, fetcher) : staleWhileRevalidate(event.request, caches, fetcher));
  });
}
