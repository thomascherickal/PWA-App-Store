/** Shared test data and fakes. */
export const app = (overrides = {}) => ({
  slug: 'demo-app',
  name: 'Demo App',
  tagline: 'A demo.',
  description: 'A demo application for tests.',
  repo: 'Demo-App',
  url: 'https://thomascherickal.github.io/Demo-App/',
  icon: 'https://thomascherickal.github.io/Demo-App/icon.png',
  category: 'Productivity',
  tags: ['demo', 'offline'],
  pwa: true,
  updated: '2026-12-01',
  added: '2026-12-01',
  ...overrides,
});

export const apps = () => [
  app(),
  app({ slug: 'budget', name: 'Sovereign Budget', repo: 'Budget-Tracker', category: 'Finance', tags: ['money'], updated: '2026-11-20', added: '2026-11-01' }),
  app({
    slug: 'resume',
    name: 'ATS Resume Builder',
    repo: 'ats',
    category: 'Career',
    tags: ['resume'],
    pwa: false,
    icon: undefined,
    updated: '2026-12-20',
    added: '2026-12-25',
  }),
];

/** A Map-backed localStorage stand-in; `failing` makes every call throw. */
export function memoryStorage(failing = false) {
  const map = new Map();
  const guard =
    (fn) =>
    (...args) => {
      if (failing) throw new Error('storage disabled');
      return fn(...args);
    };
  return { getItem: guard((k) => (map.has(k) ? map.get(k) : null)), setItem: guard((k, v) => map.set(k, String(v))), map };
}

/** A fetch stand-in answering from a table of url -> body (object for JSON, string for text, number for a status). */
export function fakeFetch(table) {
  return async (url) => {
    const key = String(url?.url ?? url);
    if (!(key in table)) throw new TypeError(`network error for ${key}`);
    const body = table[key];
    if (body instanceof Error) throw body;
    const status = typeof body === 'number' ? body : 200;
    return { ok: status < 400, status, json: async () => body, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) };
  };
}

/** A fake client serving files from { repo: { path: text } }. */
export const fakeGh = (files, repos = []) => ({
  getFile: async (_o, repo, path) => files[repo]?.[path] ?? null,
  getRepo: async (_o, name) => repos.find((r) => r.name === name) ?? null,
  listRepos: async () => repos,
});
