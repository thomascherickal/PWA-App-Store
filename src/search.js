/** Search, filter and sort for the app grid. Pure functions, no DOM. */
const fold = (text) =>
  String(text ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '');

/** True when every character of the needle appears in order in the haystack. */
export function subsequence(needle, haystack) {
  let i = 0;
  for (const ch of haystack) if (ch === needle[i]) i += 1;
  return i === needle.length;
}

const FIELDS = [
  ['name', 10],
  ['tags', 6],
  ['category', 5],
  ['tagline', 4],
  ['description', 2],
  ['repo', 2],
];

/** Scores how well an app matches a query; 0 means no match. Every word must match somewhere. */
export function score(app, query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  let total = 0;
  for (const word of words) {
    let best = 0;
    for (const [key, weight] of FIELDS) {
      const value = fold(Array.isArray(app[key]) ? app[key].join(' ') : app[key]);
      if (value.startsWith(word)) best = Math.max(best, weight * 3);
      else if (value.includes(word)) best = Math.max(best, weight * 2);
      else if (key === 'name' && word.length > 2 && subsequence(word, value)) best = Math.max(best, weight);
    }
    if (!best) return 0;
    total += best;
  }
  return total;
}

const SORTS = {
  relevance: () => 0,
  name: (a, b) => a.name.localeCompare(b.name),
  updated: (a, b) => b.updated.localeCompare(a.updated) || a.name.localeCompare(b.name),
  added: (a, b) => b.added.localeCompare(a.added) || a.name.localeCompare(b.name),
};
export const SORT_KEYS = Object.freeze(Object.keys(SORTS));

/** Applies the query, category, PWA-only and favourites filters, then sorts. */
export function filterApps(apps, view = {}) {
  const { query = '', category = 'All', sort = 'relevance', pwaOnly = false, favorites = null } = view;
  const ranked = apps
    .map((app) => ({ app, s: score(app, query) }))
    .filter(({ app, s }) => s > 0 && (category === 'All' || app.category === category))
    .filter(({ app }) => (!pwaOnly || app.pwa) && (!favorites || favorites.includes(app.slug)));
  const order = SORTS[sort] ?? SORTS.relevance;
  ranked.sort((x, y) => (sort === 'relevance' ? y.s - x.s || x.app.name.localeCompare(y.app.name) : order(x.app, y.app)));
  return ranked.map(({ app }) => app);
}

/** Categories that have at least one app, in catalog order, with a count for each. */
export function categoryCounts(apps) {
  const counts = new Map();
  for (const app of apps) counts.set(app.category, (counts.get(app.category) ?? 0) + 1);
  return [...counts.entries()].map(([name, count]) => ({ name, count }));
}
