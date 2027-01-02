import { describe, it, expect } from 'vitest';
import { detectPlatform, installSteps, installUrl, PLATFORM_LABELS } from '../../src/install-steps.js';
import { fetchJson, loadCatalog, loadHealth, readCachedCatalog, writeCachedCatalog } from '../../src/data/load.js';
import { createStorage } from '../../src/storage.js';
import { app, fakeFetch } from '../helpers/fixtures.js';

describe('detectPlatform', () => {
  it.each([
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/604.1', 0, 'ios'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Safari/605.1', 5, 'ios'],
    ['Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile', 0, 'android'],
    ['Mozilla/5.0 (Linux; Android 14) SamsungBrowser/25 Chrome/130', 0, 'samsung'],
    ['Mozilla/5.0 (Windows NT 10.0) Chrome/130 Safari/537.36 Edg/130', 0, 'edge'],
    ['Mozilla/5.0 (X11; Linux x86_64; rv:140) Gecko Firefox/140', 0, 'firefox'],
    ['Mozilla/5.0 (Windows NT 10.0) Chrome/130 Safari/537.36', 0, 'chrome'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Version/18 Safari/605.1', 0, 'safari'],
    ['curl/8', 0, 'other'],
  ])('%s -> %s', (ua, touch, platform) => expect(detectPlatform(ua, touch)).toBe(platform));
  it('defaults to other', () => expect(detectPlatform()).toBe('other'));
});

describe('installSteps', () => {
  it('gives platform steps for PWAs and bookmark advice for web apps', () => {
    expect(installSteps(app(), 'ios').join(' ')).toContain('Add to Home Screen');
    expect(installSteps(app(), 'nowhere').join(' ')).toContain("browser's menu");
    expect(installSteps(app({ pwa: false }), 'chrome')[0]).toContain('not an installable PWA');
    for (const p of Object.keys(PLATFORM_LABELS)) expect(installSteps(app(), p).length).toBeGreaterThan(1);
  });
  it('tags the app URL with the store as source', () => {
    expect(installUrl(app())).toBe('https://thomascherickal.github.io/Demo-App/?source=pwa-store');
  });
});

describe('loading', () => {
  it('returns JSON, or the fallback on a bad status, bad JSON or network error', async () => {
    expect(await fetchJson('a', 'fb', fakeFetch({ a: { x: 1 } }))).toEqual({ x: 1 });
    expect(await fetchJson('a', 'fb', fakeFetch({ a: 404 }))).toBe('fb');
    expect(await fetchJson('a', 'fb', fakeFetch({}))).toBe('fb');
    const broken = async () => ({ ok: true, json: async () => JSON.parse('{') });
    expect(await fetchJson('a', 'fb', broken)).toBe('fb');
  });
  it('keeps valid apps and reports the bad ones', async () => {
    const catalog = { apps: [app(), app({ slug: 'bad slug', repo: 'x' })] };
    const result = await loadCatalog('c.json', fakeFetch({ 'c.json': catalog }));
    expect(result.apps.map((a) => a.slug)).toEqual(['demo-app']);
    expect(result.errors[0]).toContain('kebab-case');
  });
  it('reports a missing catalog', async () => {
    expect(await loadCatalog('c.json', fakeFetch({ 'c.json': { nope: 1 } }))).toEqual({ apps: [], errors: ['catalog could not be loaded'] });
    expect((await loadCatalog('c.json', fakeFetch({}))).apps).toEqual([]);
  });
  it('loads health, defaulting to none', async () => {
    expect(await loadHealth('h.json', fakeFetch({ 'h.json': { apps: { a: { ok: true } } } }))).toEqual({ a: { ok: true } });
    expect(await loadHealth('h.json', fakeFetch({ 'h.json': {} }))).toEqual({});
    expect(await loadHealth('h.json', fakeFetch({}))).toEqual({});
  });
  it('uses the global fetch and default paths', async () => {
    globalThis.fetch = fakeFetch({ 'data/apps.json': { apps: [app()] }, 'data/health.json': { apps: {} } });
    expect((await loadCatalog()).apps).toHaveLength(1);
    expect(await loadHealth()).toEqual({});
    expect(await fetchJson('data/apps.json', null)).not.toBeNull();
    delete globalThis.fetch;
  });
  it('reads and writes a validated catalog cache, ignoring empty or bad snapshots', () => {
    const mem = new Map();
    const storage = createStorage({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) });
    expect(readCachedCatalog(storage)).toBeNull();
    writeCachedCatalog(storage, []);
    expect(mem.size).toBe(0);
    storage.set('catalog', [app({ slug: 'bad slug', repo: 'x' })]);
    expect(readCachedCatalog(storage)).toBeNull();
    writeCachedCatalog(storage, [app()]);
    expect(readCachedCatalog(storage).map((a) => a.slug)).toEqual(['demo-app']);
  });
});
