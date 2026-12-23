import { describe, it, expect, vi } from 'vitest';
import { createGitHub } from '../../scripts/lib/github.mjs';
import { liveUrl, inspectRepo, entryForRepo } from '../../scripts/lib/inspect.mjs';
import { fakeFetch, fakeGh } from '../helpers/fixtures.js';

const API = 'https://api.github.com';

describe('createGitHub', () => {
  it('pages through repos and sends the token', async () => {
    const page1 = Array.from({ length: 100 }, (_, i) => ({ name: `r${i}` }));
    const fetcher = vi.fn(fakeFetch({ [`${API}/users/o/repos?per_page=100&page=1`]: page1, [`${API}/users/o/repos?per_page=100&page=2`]: [{ name: 'last' }] }));
    const gh = createGitHub({ token: 't', fetcher });
    expect(await gh.listRepos('o')).toHaveLength(101);
    expect(fetcher.mock.calls[0][1].headers.authorization).toBe('Bearer t');
  });
  it('treats a missing page as the end, 404 as null, and other errors as failures', async () => {
    const gh = createGitHub({
      token: '',
      fetcher: fakeFetch({ [`${API}/users/o/repos?per_page=100&page=1`]: 404, [`${API}/repos/o/r/contents/x`]: 'text', [`${API}/repos/o/r`]: 500 }),
    });
    expect(await gh.listRepos('o')).toEqual([]);
    expect(await gh.getFile('o', 'r', 'x')).toBe('text');
    await expect(gh.getRepo('o', 'r')).rejects.toThrow('GitHub 500');
  });
  it('defaults to the environment token and global fetch', async () => {
    process.env.GITHUB_TOKEN = 'env';
    globalThis.fetch = vi.fn(fakeFetch({ [`${API}/repos/o/r`]: { name: 'r' } }));
    expect(await createGitHub().getRepo('o', 'r')).toEqual({ name: 'r' });
    expect(globalThis.fetch.mock.calls[0][1].headers.authorization).toBe('Bearer env');
    delete process.env.GITHUB_TOKEN;
    delete globalThis.fetch;
  });
});

describe('inspect', () => {
  it('builds live URLs from the homepage or GitHub Pages', () => {
    expect(liveUrl('o', { name: 'r', homepage: 'https://o.github.io/r' })).toBe('https://o.github.io/r/');
    expect(liveUrl('o', { name: 'r', homepage: '' })).toBe('https://o.github.io/r/');
    expect(liveUrl('o', { name: 'r', homepage: 'thedigitalfuturist.com' })).toBe('https://o.github.io/r/');
  });
  it('detects a PWA from manifest plus worker, in the root or public folder', async () => {
    const html = '<link rel="manifest" href="./m.json"><script>navigator.serviceWorker.register("sw.js")</script>';
    const gh = fakeGh({
      a: { 'index.html': html, 'm.json': '{"name":"A"}' },
      b: { 'index.html': '<link rel="manifest" href="m.json">', 'public/m.json': '{"name":"B"}', 'sw.js': 'x' },
    });
    expect((await inspectRepo(gh, 'o', { name: 'a' })).pwa).toBe(true);
    expect((await inspectRepo(gh, 'o', { name: 'b' })).manifest).toEqual({ name: 'B' });
  });
  it('is not a PWA without a worker, with a broken or remote manifest, or without a page', async () => {
    const gh = fakeGh({
      c: { 'index.html': '<link rel="manifest" href="m.json">', 'm.json': '{"name":"C"}' },
      d: { 'index.html': '<link rel="manifest" href="m.json">', 'm.json': '{bad', 'sw.js': 'x' },
      e: { 'index.html': '<link rel="manifest" href="https://cdn/m.json">' },
      f: { 'index.html': '<link rel="manifest" href="gone.json">', 'sw.js': 'x' },
    });
    for (const name of ['c', 'd', 'e', 'f']) expect((await inspectRepo(gh, 'o', { name })).pwa).toBe(false);
    expect((await inspectRepo(gh, 'o', { name: 'none' })).isApp).toBe(false);
  });
  it('makes an entry or null', async () => {
    const gh = fakeGh({ g: { 'index.html': '<title>G App</title>' } });
    expect((await entryForRepo(gh, 'o', { name: 'g', description: null }, '2026-12-24')).name).toBe('G App');
    expect(await entryForRepo(gh, 'o', { name: 'none' }, '2026-12-24')).toBeNull();
  });
});
