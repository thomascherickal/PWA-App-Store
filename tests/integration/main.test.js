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
    expect(document.getElementById('app-total').textContent).toBe('3');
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
  it('opens favourites from the app shortcut and copes without matchMedia', async () => {
    loadPage();
    window.localStorage.clear();
    delete window.matchMedia;
    const win = { document, navigator: window.navigator, location: { hash: '', search: '?favorites=1' }, addEventListener: () => {} };
    const app = await start(win, fakeFetch(table));
    expect(app.view().favOnly).toBe(true);
    expect(app.theme()).toBe('light');
  });
  it('uses the real window and fetch by default', async () => {
    loadPage();
    globalThis.fetch = fakeFetch(table);
    window.localStorage.clear();
    expect((await start()).view().query).toBe('');
    delete globalThis.fetch;
  });
});
