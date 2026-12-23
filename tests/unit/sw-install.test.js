import { describe, it, expect, vi } from 'vitest';
import { installWorker, VERSION, SHELL } from '../../src/sw-core.js';
import { readdir } from 'node:fs/promises';

function fakeWorker() {
  const listeners = {};
  const caches = {
    open: vi.fn(async () => ({ addAll: vi.fn(async () => {}), match: async () => undefined, put: async () => {} })),
    keys: async () => [VERSION, 'old'],
    delete: vi.fn(async () => true),
  };
  const sw = {
    caches,
    location: { origin: 'https://a.io' },
    skipWaiting: vi.fn(),
    clients: { claim: vi.fn() },
    fetch: vi.fn(async () => ({
      ok: true,
      clone() {
        return this;
      },
    })),
    addEventListener: (type, fn) => {
      listeners[type] = fn;
    },
  };
  const fire = async (type, extra = {}) => {
    let waited;
    const event = { waitUntil: (p) => (waited = p), respondWith: (p) => (waited = p), ...extra };
    listeners[type](event);
    return waited;
  };
  return { sw, fire };
}

describe('installWorker', () => {
  it('precaches the shell, clears old caches and claims clients', async () => {
    const { sw, fire } = fakeWorker();
    installWorker(sw);
    await fire('install');
    expect(sw.skipWaiting).toHaveBeenCalled();
    await fire('activate');
    expect(sw.caches.delete).toHaveBeenCalledWith('old');
    expect(sw.clients.claim).toHaveBeenCalled();
  });
  it('answers same-origin requests and leaves others alone', async () => {
    const { sw, fire } = fakeWorker();
    installWorker(sw);
    expect(await fire('fetch', { request: { url: 'https://b.io/x', method: 'GET' } })).toBeUndefined();
    expect((await fire('fetch', { request: { url: 'https://a.io/data/apps.json', method: 'GET' } })).ok).toBe(true);
    expect((await fire('fetch', { request: { url: 'https://a.io/index.html', method: 'GET' } })).ok).toBe(true);
    expect(sw.fetch).toHaveBeenCalledTimes(2);
  });
  it('precaches every app module', async () => {
    const files = async (dir) => (await readdir(new URL(`../../${dir}/`, import.meta.url))).filter((f) => f.endsWith('.js')).map((f) => `${dir}/${f}`);
    const modules = [...(await files('src')), ...(await files('src/ui')), ...(await files('src/data')), ...(await files('src/markdown'))].filter(
      (f) => !['src/sw-core.js', 'src/sw-shell.js'].includes(f),
    );
    for (const m of modules) expect(SHELL).toContain(m);
  });
});

describe('entry points', () => {
  it('sw.js installs the worker on self', async () => {
    const { sw } = fakeWorker();
    globalThis.self = sw;
    await import('../../sw.js');
    delete globalThis.self;
  });
  it('boot.js starts the store', async () => {
    vi.doMock('../../src/main.js', () => ({ start: vi.fn() }));
    const { start } = await import('../../src/main.js');
    await import('../../src/boot.js');
    expect(start).toHaveBeenCalled();
    vi.doUnmock('../../src/main.js');
  });
});
