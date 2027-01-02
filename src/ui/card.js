import { h, external } from '../dom.js';
import { appHref } from '../router.js';
import { appIcon } from './icon.js';
import { pwaBadge, healthBadge, freshness } from './badges.js';

/** A favourite toggle; `onToggle` returns the new state. */
export function favoriteButton(app, isFavorite, onToggle) {
  const button = h(
    'button',
    { type: 'button', class: 'fav', 'aria-pressed': String(isFavorite), 'aria-label': `Favourite ${app.name}` },
    isFavorite ? '★' : '☆',
  );
  button.addEventListener('click', () => {
    const on = onToggle(app.slug);
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? '★' : '☆';
  });
  return button;
}

/** One app card in the grid. */
export function appCard(app, ctx, eager = false) {
  return h(
    'article',
    { class: 'card app-card', dataset: { slug: app.slug } },
    h('div', { class: 'app-card__head' }, appIcon(app, 56, eager), favoriteButton(app, ctx.state.isFavorite(app.slug), ctx.state.toggleFavorite)),
    h('h3', { class: 'app-card__name' }, h('a', { href: appHref(app.slug), text: app.name })),
    h('p', { class: 'app-card__tagline', text: app.tagline }),
    h('p', { class: 'app-card__summary', text: app.summary ?? app.description }),
    h(
      'div',
      { class: 'app-card__meta' },
      h('span', { class: 'chip', text: app.category }),
      pwaBadge(app),
      freshness(app, ctx.today),
      healthBadge(ctx.health[app.slug]),
    ),
    h(
      'div',
      { class: 'app-card__actions' },
      external(app.url, 'Open', { class: 'btn btn--primary', onclick: () => ctx.state.markOpened(app.slug) }),
      h('a', { class: 'btn', href: appHref(app.slug), text: app.pwa ? 'Install' : 'Details' }),
      h('a', { class: 'app-card__more', href: appHref(app.slug), 'aria-label': `Read more about ${app.name}`, text: 'Read more' }),
    ),
  );
}
