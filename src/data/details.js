const cache = new Map();

/** Fetches an app's long description (Markdown) once per visit; returns null when it is missing or the network fails. */
export async function loadDetail(slug, fetcher = globalThis.fetch) {
  if (cache.has(slug)) return cache.get(slug);
  try {
    const response = await fetcher(`data/details/${slug}.md`);
    if (!response.ok) return null;
    const text = await response.text();
    cache.set(slug, text);
    return text;
  } catch {
    return null;
  }
}

/** Forgets every cached description (used by tests). */
export const clearDetailCache = () => cache.clear();
