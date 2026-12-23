import { h, external } from '../dom.js';
import { appIcon } from './icon.js';
import { pwaBadge, healthBadge } from './badges.js';
import { favoriteButton } from './card.js';
import { themeChip } from './theme-chip.js';
import { renderMarkdown } from '../markdown.js';
import { loadDetail } from '../data/details.js';
import { installSteps, installUrl, PLATFORM_LABELS } from '../install-steps.js';

const repoUrl = (owner, app) => `https://github.com/${owner}/${app.repo}`;

async function share(app, nav, button) {
  const data = { title: app.name, text: app.tagline, url: app.url };
  try {
    if (nav.share) await nav.share(data);
    else await nav.clipboard.writeText(app.url);
    button.textContent = nav.share ? 'Shared' : 'Link copied';
  } catch {
    button.textContent = 'Could not share';
  }
}

/** Fills a slot with the app's long description, or a calm fallback when there is none. */
async function fillLong(slot, slug, fetcher) {
  const text = await loadDetail(slug, fetcher);
  slot.removeAttribute('aria-busy');
  slot.replaceChildren(text?.trim() ? renderMarkdown(text) : h('p', { class: 'muted', text: 'No detailed description yet.' }));
}

/** The details panel for one app, with install steps for the visitor's browser. */
export function appDetail(app, ctx) {
  const steps = installSteps(app, ctx.platform);
  const shareButton = h('button', { type: 'button', class: 'btn', text: 'Share' });
  shareButton.addEventListener('click', () => share(app, ctx.nav, shareButton));
  const long = h('section', { class: 'detail__long', 'aria-busy': 'true', 'aria-label': 'About this app' }, h('p', { class: 'muted', text: 'Loading…' }));
  fillLong(long, app.slug, ctx.fetcher);
  const open = () => ctx.state.markOpened(app.slug);
  return h(
    'div',
    { class: 'detail card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'detail-title', tabindex: '-1' },
    h('button', { type: 'button', class: 'detail__close', 'aria-label': 'Close details', onclick: ctx.onClose }, '×'),
    h(
      'div',
      { class: 'detail__head' },
      appIcon(app, 72),
      h('div', {}, h('h2', { id: 'detail-title', text: app.name }), h('p', { class: 'muted', text: app.tagline })),
    ),
    themeChip(ctx.theme, ctx.setTheme),
    h('div', { class: 'app-card__meta' }, h('span', { class: 'chip', text: app.category }), pwaBadge(app), healthBadge(ctx.health[app.slug])),
    h('p', { text: app.summary ?? app.description }),
    h(
      'ul',
      { class: 'tags', 'aria-label': 'Tags' },
      (app.tags ?? []).map((t) => h('li', { class: 'chip chip--tag', text: `#${t}` })),
    ),
    long,
    h('h3', { text: app.pwa ? `Install on ${PLATFORM_LABELS[ctx.platform]}` : 'How to keep it handy' }),
    h(
      'ol',
      { class: 'steps' },
      steps.map((s) => h('li', { text: s })),
    ),
    h(
      'div',
      { class: 'app-card__actions' },
      external(installUrl(app), app.pwa ? 'Open to install' : 'Open app', { class: 'btn btn--primary', onclick: open }),
      favoriteButton(app, ctx.state.isFavorite(app.slug), ctx.state.toggleFavorite),
      shareButton,
      external(repoUrl(ctx.owner, app), 'Source on GitHub', { class: 'btn' }),
    ),
    h('p', { class: 'muted small', text: `Updated ${app.updated} · Added ${app.added}` }),
  );
}
