// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { parseRoute, appHref, watchRoute } from '../../src/router.js';
import { actionFor, bindShortcuts, SHORTCUTS } from '../../src/shortcuts.js';

describe('router', () => {
  it('parses app routes and defaults to the grid', () => {
    expect(parseRoute('#/app/uriel')).toEqual({ view: 'app', slug: 'uriel' });
    expect(parseRoute('#/app/Bad Slug')).toEqual({ view: 'grid' });
    expect(parseRoute()).toEqual({ view: 'grid' });
    expect(appHref('x')).toBe('#/app/x');
  });
  it('reports the route now and on every hash change until stopped', () => {
    const seen = vi.fn();
    window.location.hash = '#/app/a';
    const stop = watchRoute(seen);
    window.location.hash = '#/app/b';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    stop();
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(seen.mock.calls.map((c) => c[0].slug)).toEqual(['a', 'b']);
  });
});

describe('shortcuts', () => {
  const key = (k, extra = {}) => ({ key: k, target: document.body, ...extra });
  it('maps keys to actions', () => {
    expect(actionFor(key('/'))).toBe('search');
    expect(actionFor(key('k', { ctrlKey: true }))).toBe('search');
    expect(actionFor(key('K', { metaKey: true }))).toBe('search');
    expect(actionFor(key('T'))).toBe('theme');
    expect(actionFor(key('f'))).toBe('favorites');
    expect(actionFor(key('?'))).toBe('help');
    expect(actionFor(key('Escape', { target: document.createElement('input') }))).toBe('escape');
    expect(actionFor(key('x'))).toBeNull();
  });
  it('ignores keys while typing or with modifiers', () => {
    const editable = Object.assign(document.createElement('div'), { isContentEditable: true });
    expect(actionFor(key('t', { target: document.createElement('input') }))).toBeNull();
    expect(actionFor(key('t', { target: editable }))).toBeNull();
    expect(actionFor(key('t', { altKey: true }))).toBeNull();
    expect(actionFor(key('t', { ctrlKey: true }))).toBeNull();
    expect(actionFor(key('t', { target: null }))).toBe('theme');
  });
  it('runs handlers and can be unbound', () => {
    const theme = vi.fn();
    const stop = bindShortcuts({ theme });
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 't' }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'f' }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    stop();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 't' }));
    expect(theme).toHaveBeenCalledTimes(1);
    expect(SHORTCUTS.length).toBe(5);
  });
});
