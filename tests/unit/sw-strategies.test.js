import { describe, it, expect } from 'vitest';
import { networkFirst, staleWhileRevalidate, route } from '../../src/sw-core.js';

const fakeCaches = () => {
  const stores = new Map();
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const map = stores.get(name);
    return {
      put: async (req, res) => map.set(String(req), res),
      match: async (req) => map.get(String(req)),
      addAll: async (list) => list.forEach((u) => map.set(u, 'x')),
    };
  };
  return { open, stores, keys: async () => [...stores.keys()], delete: async (k) => stores.delete(k) };
};
const ok = (body = 'fresh') => ({
  ok: true,
  body,
  clone() {
    return this;
  },
});

describe('service worker strategies', () => {
  it('routes only same-origin GETs, data network-first', () => {
    const req = (url, method = 'GET') => ({ url, method });
    expect(route(req('https://a.io/s/data/apps.json'), 'https://a.io')).toBe('network');
    expect(route(req('https://a.io/s/index.html'), 'https://a.io')).toBe('cache');
    expect(route(req('https://b.io/x'), 'https://a.io')).toBeNull();
    expect(route(req('https://a.io/x', 'POST'), 'https://a.io')).toBeNull();
  });
  it('networkFirst caches fresh copies and falls back offline', async () => {
    const caches = fakeCaches();
    expect((await networkFirst('u', caches, async () => ok())).body).toBe('fresh');
    expect(
      (
        await networkFirst('u', caches, async () => {
          throw new Error('offline');
        })
      ).body,
    ).toBe('fresh');
    expect((await networkFirst('v', caches, async () => ({ ok: false }))).ok).toBe(false);
    expect(
      (
        await networkFirst('w', caches, async () => {
          throw new Error('offline');
        })
      ).type,
    ).toBe('error');
  });
  it('staleWhileRevalidate serves cache, refreshes, and survives offline', async () => {
    const caches = fakeCaches();
    expect((await staleWhileRevalidate('u', caches, async () => ok('one'))).body).toBe('one');
    expect((await staleWhileRevalidate('u', caches, async () => ok('two'))).body).toBe('one');
    await new Promise((r) => setTimeout(r));
    expect(
      (
        await staleWhileRevalidate('u', caches, async () => {
          throw new Error('x');
        })
      ).body,
    ).toBe('two');
    expect((await staleWhileRevalidate('n', caches, async () => ({ ok: false }))).ok).toBe(false);
    expect(
      (
        await staleWhileRevalidate('m', caches, async () => {
          throw new Error('x');
        })
      ).type,
    ).toBe('error');
  });
});
