/** Offline support for the store: same-origin assets and catalog use stale-while-revalidate for instant loads. */
import { SHELL } from './sw-shell.js';

export const VERSION = 'pwa-store-v11';
export { SHELL };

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

/** Picks a strategy: every same-origin GET uses stale-while-revalidate. */
export function route(request, scopeOrigin) {
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scopeOrigin) return null;
  return 'cache';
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
    if (!route(event.request, sw.location.origin)) return;
    event.respondWith(staleWhileRevalidate(event.request, caches, fetcher));
  });
}
