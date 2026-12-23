import { loadCatalog, loadHealth } from './data/load.js';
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
  const state = createState();
  const splash = showSplash(win, () => initialTheme(state.theme()));
  const [{ apps }, health] = await Promise.all([loadCatalog('data/apps.json', fetcher), loadHealth('data/health.json', fetcher)]);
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
    health,
    state,
    win,
    owner: 'thomascherickal',
    today: new Date(),
    fetcher,
    nav: win.navigator,
    platform: detectPlatform(win.navigator.userAgent, win.navigator.maxTouchPoints),
    theme: initialTheme(state.theme()),
  });
  splash.reapply();
  splash.setTagline(`${apps.length} apps by Thomas Cherickal`);
  watchRoute(app.showRoute, win);
  bindShortcuts(app.actions, doc);
  wireInstallButton(slot('install-store'), win);
  slot('app-total').textContent = String(apps.length);
  if (new URLSearchParams(win.location.search).has('favorites')) app.actions.favorites();
  registerWorker(win.navigator);
  return app;
}
