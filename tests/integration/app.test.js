// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../../src/app.js';
import { loadPage, slotsOf, type, tick } from '../helpers/page.js';
import { apps } from '../helpers/fixtures.js';
import { uiCtx, click } from '../helpers/ui.js';

const build = (extra = {}) => {
  const doc = loadPage();
  const ctx = uiCtx();
  delete ctx.onClose;
  const app = createApp({ ...ctx, slots: slotsOf(doc), apps: apps(), win: window, theme: 'dark', ...extra });
  return { app, doc, ctx };
};
const cards = (doc) => [...doc.querySelectorAll('.app-card')].map((c) => c.dataset.slug);

describe('store app', () => {
  beforeEach(() => (window.location.hash = ''));

  it('renders the grid, chips, count and look', () => {
    const { doc, app } = build();
    expect(cards(doc)).toHaveLength(3);
    expect(doc.querySelectorAll('#chips button')).toHaveLength(4);
    expect(doc.getElementById('count').textContent).toBe('Showing 3 of 3 apps');
    expect(doc.documentElement.dataset.theme).toBe('dark');
    expect(app.theme()).toBe('dark');
  });
  it('filters by search, category, installable and favourites', () => {
    const { doc, app, ctx } = build();
    type(doc.getElementById('search'), 'budget');
    expect(cards(doc)).toEqual(['budget']);
    type(doc.getElementById('search'), '');
    click(doc.querySelectorAll('#chips button')[3]);
    expect(cards(doc)).toEqual(['resume']);
    app.update({ category: 'All' });
    tick(doc.getElementById('pwa-only'), true);
    expect(cards(doc)).not.toContain('resume');
    tick(doc.getElementById('pwa-only'), false);
    ctx.state.toggleFavorite('budget');
    app.actions.favorites();
    expect(cards(doc)).toEqual(['budget']);
    expect(app.view().favOnly).toBe(true);
  });
  it('opens and closes the details for a route', () => {
    const { doc, app } = build();
    app.showRoute({ view: 'app', slug: 'budget' });
    expect(doc.getElementById('detail').hidden).toBe(false);
    expect(document.activeElement.classList.contains('detail')).toBe(true);
    window.location.hash = '#/app/budget';
    app.actions.escape();
    expect(window.location.hash).toBe('');
    app.showRoute({ view: 'app', slug: 'missing' });
    expect(doc.getElementById('detail').hidden).toBe(true);
  });
  it('closes from the backdrop even without a hash', () => {
    const { doc, app } = build();
    app.showRoute({ view: 'app', slug: 'budget' });
    click(doc.querySelector('.backdrop'));
    expect(doc.getElementById('detail').hidden).toBe(true);
  });
  it('shows help, cycles the look, focuses and clears search', () => {
    const { doc, app, ctx } = build();
    app.actions.help();
    expect(doc.getElementById('detail').textContent).toContain('Keyboard shortcuts');
    app.actions.escape();
    expect(doc.getElementById('detail').hidden).toBe(true);
    app.actions.theme();
    expect(app.theme()).toBe('playful');
    expect(doc.getElementById('theme').value).toBe('playful');
    expect(ctx.state.theme()).toBe('playful');
    app.actions.search();
    expect(document.activeElement.id).toBe('search');
    type(doc.getElementById('search'), 'zzz');
    app.actions.escape();
    expect(doc.getElementById('search').value).toBe('');
    expect(cards(doc)).toHaveLength(3);
  });
  it('shows the recent row after an app is opened', () => {
    const { doc, app, ctx } = build();
    ctx.state.markOpened('budget');
    app.update({});
    expect(doc.getElementById('recent').textContent).toContain('Jump back in');
  });
  it('refreshes apps and health incrementally, skipping no-op updates', () => {
    const { doc, app } = build();
    app.setApps([]);
    app.setApps(apps());
    app.setHealth({});
    app.setApps([apps()[0]]);
    expect(cards(doc)).toEqual(['demo-app']);
    app.setHealth({ 'demo-app': { ok: false, checked: 'x' } });
    expect(doc.body.textContent).toContain('Unreachable');
  });
});
