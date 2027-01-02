import { loadCatalog, loadHealth, readCachedCatalog, writeCachedCatalog } from './data/load.js';
import { createStorage } from './storage.js';
import { createState } from './state.js';
import { initialTheme } from './themes.js';
import { detectPlatform } from './install-steps.js';
import { watchRoute } from './router.js';
import { bindShortcuts } from './shortcuts.js';
import { registerWorker, wireInstallButton } from './pwa.js';
import { createApp } from './app.js';
import { showSplash } from './splash.js';

/** Starts the store on a page; every outside dependency can be swapped in tests. */
export async function start(win = globalThis.window, fetcher = globalThis.fetch) {
  const doc = win.document;
  const slot = (id) => doc.getElementById(id);
  const storage = createStorage(win.localStorage);
  const state = createState(storage);
  const splash = showSplash(win, () => initialTheme(state.theme()));
  const catalogPromise = loadCatalog('data/apps.json', fetcher);
  const healthPromise = loadHealth('data/health.json', fetcher);
  const cached = readCachedCatalog(storage);
  const apps = cached ?? (await catalogPromise).apps;
  if (!cached) writeCachedCatalog(storage, apps);
  const slots = {
    toolbar: slot('toolbar'),
    chips: slot('chips'),
    count: slot('count'),
    grid: slot('grid'),
    recent: slot('recent'),
    detail: slot('detail'),
    theme: slot('theme-slot'),
  };
  const app = createApp({
    slots,
    apps,
    health: {},
    state,
    win,
    today: new Date(),
    fetcher,
    nav: win.navigator,
    platform: detectPlatform(win.navigator.userAgent, win.navigator.maxTouchPoints),
    theme: initialTheme(state.theme()),
  });
  splash.reapply();
  watchRoute(app.showRoute, win);
  bindShortcuts(app.actions, doc);
  wireInstallButton(slot('install-store'), win);
  if (new URLSearchParams(win.location.search).has('favorites')) app.actions.favorites();
  registerWorker(win.navigator);
  if (cached) {
    const fresh = (await catalogPromise).apps;
    writeCachedCatalog(storage, fresh);
    app.setApps(fresh);
  }
  app.setHealth(await healthPromise);
  return app;
}
