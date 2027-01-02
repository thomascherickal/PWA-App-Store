import { h, mount } from './dom.js';
import { filterApps, categoryCounts } from './search.js';
import { toolbar, categoryChips } from './ui/toolbar.js';
import { appGrid, recentRow, resultCount } from './ui/grid.js';
import { appDetail } from './ui/detail.js';
import { themeControls } from './ui/theme-picker.js';
import { shortcutsHelp } from './ui/help.js';
import { applyTheme, nextTheme } from './themes.js';
import { parseRoute } from './router.js';

/** Wires the store together. `env` holds the page's slots and everything from the outside world. */
export function createApp(env) {
  const { slots, state, win } = env;
  let apps = env.apps;
  const ctx = { ...env, onClose: () => (win.location.hash ? (win.location.hash = '') : showRoute({ view: 'grid' })) };
  let view = { query: '', category: 'All', sort: 'relevance', pwaOnly: false, favOnly: false };
  let theme = applyTheme(env.theme, win.document).id;

  const setTheme = (id) => {
    theme = applyTheme(id, win.document).id;
    state.setTheme(theme);
    win.document.getElementById('theme').value = theme;
  };
  const renderList = () => {
    const shown = filterApps(apps, { ...view, favorites: view.favOnly ? state.favorites() : null });
    mount(
      slots.chips,
      categoryChips(categoryCounts(apps), view.category, apps.length, (category) => update({ category })),
    );
    mount(slots.count, resultCount(shown.length, apps.length));
    mount(slots.grid, appGrid(shown, ctx));
    mount(slots.recent, recentRow(apps, ctx) ?? []);
  };
  const update = (patch) => {
    view = { ...view, ...patch };
    renderList();
  };
  function showRoute(route) {
    const app = route.view === 'app' && apps.find((a) => a.slug === route.slug);
    slots.detail.hidden = !app;
    mount(slots.detail, app ? [h('div', { class: 'backdrop', onclick: ctx.onClose }), appDetail(app, { ...ctx, theme, setTheme })] : []);
    if (app) slots.detail.querySelector('.detail').focus();
  }

  mount(
    slots.toolbar,
    toolbar(view, (next) => update(next)),
  );
  mount(slots.theme, themeControls(theme, setTheme));
  renderList();
  showRoute(parseRoute(win.location.hash));

  const search = () => win.document.getElementById('search');
  const actions = {
    search: () => search().focus(),
    theme: () => setTheme(nextTheme(theme)),
    favorites: () => {
      win.document.getElementById('fav-only').checked = true;
      update({ favOnly: true });
    },
    help: () => {
      mount(slots.detail, shortcutsHelp(ctx.onClose));
      slots.detail.hidden = false;
    },
    escape: () => {
      if (!slots.detail.hidden) return ctx.onClose();
      search().value = '';
      update({ query: '' });
    },
  };
  const setApps = (next) => {
    if (!next.length || JSON.stringify(next) === JSON.stringify(apps)) return;
    apps = next;
    renderList();
    showRoute(parseRoute(win.location.hash));
  };
  const setHealth = (next) => {
    if (!Object.keys(next).length) return;
    ctx.health = next;
    renderList();
  };
  return { actions, showRoute, view: () => ({ ...view }), theme: () => theme, update, setApps, setHealth };
}
