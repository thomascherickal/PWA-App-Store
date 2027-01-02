import { validateApp, validateCatalog } from './schema.js';

/** Fetches a JSON file and returns its data, or a fallback when it is missing or broken. */
export async function fetchJson(url, fallback, fetcher = globalThis.fetch) {
  try {
    const response = await fetcher(url);
    if (!response.ok) return fallback;
    return await response.json();
  } catch {
    return fallback;
  }
}

/** Loads the catalog and keeps only the valid apps, so one bad entry never blanks the store. */
export async function loadCatalog(url = 'data/apps.json', fetcher = globalThis.fetch) {
  const catalog = await fetchJson(url, null, fetcher);
  if (!catalog || !Array.isArray(catalog.apps)) return { apps: [], errors: ['catalog could not be loaded'] };
  const errors = validateCatalog(catalog);
  const apps = catalog.apps.filter((app) => validateApp(app).length === 0);
  return { apps, errors };
}

/** Returns valid cached apps from storage, or null when empty or corrupt. */
export function readCachedCatalog(storage) {
  const saved = storage.get('catalog', null);
  if (!Array.isArray(saved) || !saved.length) return null;
  const apps = saved.filter((app) => validateApp(app).length === 0);
  return apps.length ? apps : null;
}

/** Persists the validated catalog for instant rendering on the next visit. */
export const writeCachedCatalog = (storage, apps) => {
  if (apps.length) storage.set('catalog', apps);
};

/** Loads the health report written by the scheduled check: { slug: { ok, checked } }. */
export const loadHealth = (url = 'data/health.json', fetcher = globalThis.fetch) => fetchJson(url, {}, fetcher).then((data) => data?.apps ?? {});
