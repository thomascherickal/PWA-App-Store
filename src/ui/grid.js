import { h, external } from '../dom.js';
import { appCard } from './card.js';
import { appIcon } from './icon.js';

/** The grid of matching apps, or a friendly empty state. */
export function appGrid(apps, ctx) {
  if (!apps.length) {
    return h(
      'div',
      { class: 'empty card', role: 'status' },
      h('h3', { text: 'No apps match' }),
      h('p', { class: 'muted', text: 'Try another word, pick "All", or turn off the filters.' }),
    );
  }
  return h(
    'div',
    { class: 'grid', role: 'list' },
    apps.map((app, i) => h('div', { role: 'listitem' }, appCard(app, ctx, i < 4))),
  );
}

/** A small row of the apps opened most recently on this device. */
export function recentRow(all, ctx) {
  const apps = ctx.state
    .recent()
    .map((slug) => all.find((a) => a.slug === slug))
    .filter(Boolean);
  if (!apps.length) return null;
  return h(
    'section',
    { class: 'recent', 'aria-label': 'Recently opened' },
    h('h2', { class: 'section-title', text: 'Jump back in' }),
    h(
      'div',
      { class: 'recent__row' },
      apps.map((app) =>
        external(app.url, h('span', { class: 'recent__item' }, appIcon(app, 32, true), app.name), {
          class: 'recent__link',
          onclick: () => ctx.state.markOpened(app.slug),
        }),
      ),
    ),
  );
}

/** "Showing 3 of 8 apps" for screen readers and sighted visitors. */
export const resultCount = (shown, total) => h('p', { class: 'muted', role: 'status', 'aria-live': 'polite', text: `Showing ${shown} of ${total} apps` });
