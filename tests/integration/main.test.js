// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { start } from '../../src/main.js';
import { loadPage } from '../helpers/page.js';
import { apps, fakeFetch } from '../helpers/fixtures.js';

const table = { 'data/apps.json': { apps: apps() }, 'data/health.json': { apps: { budget: { ok: false, checked: 'x' } } } };

describe('start', () => {
  it('loads the catalog and health, then wires routes, shortcuts and the worker', async () => {
    loadPage();
    window.localStorage.clear();
    const register = vi.fn(async () => ({}));
    Object.defineProperty(window.navigator, 'serviceWorker', { value: { register }, configurable: true });
    window.matchMedia = () => ({ matches: true });
    const app = await start(window, fakeFetch(table));
    expect(document.querySelectorAll('.app-card')).toHaveLength(3);
    expect(document.body.textContent).toContain('Unreachable');
    expect(app.theme()).toBe('dark');
    expect(register).toHaveBeenCalled();
    window.location.hash = '#/app/budget';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(document.getElementById('detail').hidden).toBe(false);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(window.location.hash).toBe('');
  });
  it('opens favourites from the app shortcut and defaults a new visitor to Dark', async () => {
    loadPage();
    window.localStorage.clear();
    const reduced = () => ({ matches: true });
    const win = { document, navigator: window.navigator, location: { hash: '', search: '?favorites=1' }, addEventListener: () => {}, matchMedia: reduced };
    const app = await start(win, fakeFetch(table));
    expect(app.view().favOnly).toBe(true);
    expect(app.theme()).toBe('dark');
  });
  it('shows the splash over the store, with the app count, then settles on the saved look', async () => {
    vi.useFakeTimers();
    loadPage();
    window.localStorage.setItem('pwa-store:theme', '"techno"');
    delete window.matchMedia;
    const app = await start(window, fakeFetch(table));
    expect(document.querySelector('.splash__tagline').textContent).toBe('Apps by Thomas Cherickal | The Digital Futurist | Generative AI Consultant');
    expect(document.documentElement.dataset.theme).toBe('light');
    vi.runAllTimers();
    expect(document.querySelector('.splash')).toBeNull();
    expect(document.documentElement.dataset.theme).toBe('techno');
    expect(app.theme()).toBe('techno');
    vi.useRealTimers();
  });
  it('renders cached apps immediately and refreshes from the network in the background', async () => {
    loadPage();
    window.localStorage.clear();
    window.localStorage.setItem('pwa-store:catalog', JSON.stringify([apps()[0]]));
    window.matchMedia = () => ({ matches: true });
    let release;
    const pending = new Promise((r) => (release = r));
    const fetcher = (url) => pending.then(() => fakeFetch(table)(url));
    const booting = start(window, fetcher);
    expect(document.querySelectorAll('.app-card')).toHaveLength(1);
    release();
    await booting;
    expect(document.querySelectorAll('.app-card')).toHaveLength(3);
  });
  it('uses the real window and fetch by default', async () => {
    loadPage();
    globalThis.fetch = fakeFetch(table);
    window.localStorage.clear();
    window.matchMedia = () => ({ matches: true });
    expect((await start()).view().query).toBe('');
    delete globalThis.fetch;
  });
});
