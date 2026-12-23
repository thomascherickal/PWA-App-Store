import { createStorage } from './storage.js';

export const RECENT_LIMIT = 6;

/** Favourites, recently opened apps and the chosen look, kept per device. */
export function createState(storage = createStorage()) {
  let favorites = storage.get('favorites', []);
  let recent = storage.get('recent', []);
  if (!Array.isArray(favorites)) favorites = [];
  if (!Array.isArray(recent)) recent = [];
  return {
    favorites: () => [...favorites],
    recent: () => [...recent],
    isFavorite: (slug) => favorites.includes(slug),
    toggleFavorite(slug) {
      favorites = favorites.includes(slug) ? favorites.filter((s) => s !== slug) : [...favorites, slug];
      storage.set('favorites', favorites);
      return favorites.includes(slug);
    },
    markOpened(slug) {
      recent = [slug, ...recent.filter((s) => s !== slug)].slice(0, RECENT_LIMIT);
      storage.set('recent', recent);
    },
    theme: () => storage.get('theme', null),
    setTheme: (id) => storage.set('theme', id),
  };
}
