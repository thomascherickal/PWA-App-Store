import { describe, it, expect, vi } from 'vitest';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { jsonFeed, rss, sitemap, llmsTxt, SITE } from '../../scripts/lib/feeds.mjs';
import { main as buildFeeds } from '../../scripts/build-feeds.mjs';
import { main as health, checkApp } from '../../scripts/health-check.mjs';
import { main as validate } from '../../scripts/validate-catalog.mjs';
import { apps, app, fakeFetch } from '../helpers/fixtures.js';

describe('feeds', () => {
  const list = apps();
  it('builds a JSON Feed newest first', () => {
    const feed = jsonFeed(list);
    expect(feed.items.map((i) => i.id)).toEqual(['resume', 'demo-app', 'budget']);
    expect(feed.items[0].tags).toEqual(['Career', 'resume']);
    expect(jsonFeed([app({ tags: undefined })]).items[0].tags).toEqual(['Productivity']);
  });
  it('escapes XML in RSS and the sitemap', () => {
    const xml = rss([app({ name: 'A & <B> "C"', added: '2026-12-01' }), app({ slug: 'z', name: 'Z', added: '2026-12-01' })]);
    expect(xml).toContain('A &amp; &lt;B&gt; &quot;C&quot;');
    expect(xml.indexOf('A &amp;')).toBeLessThan(xml.indexOf('<title>Z'));
    expect(sitemap(list)).toContain(`<loc>${SITE}#/app/budget</loc>`);
  });
  it('writes llms.txt', () => expect(llmsTxt(list)).toContain('(web app, Career)'));
  it('writes all four files', async () => {
    const files = {};
    const log = vi.fn();
    expect(await buildFeeds([], { read: async () => ({ apps: list }), write: async (n, t) => (files[n] = t), log })).toBe(0);
    expect(Object.keys(files)).toEqual(['feed.json', 'rss.xml', 'sitemap.xml', 'llms.txt']);
    const root = pathToFileURL(`${await mkdtemp(join(tmpdir(), 'f-'))}/`);
    await buildFeeds([], { read: async () => ({ apps: list }), root, log });
    expect(await readFile(new URL('llms.txt', root), 'utf8')).toContain('Sovereign Budget');
  });
});

describe('health check', () => {
  it('marks 2xx and 3xx online, errors and 4xx down', async () => {
    expect(await checkApp(app(), fakeFetch({ [app().url]: 200 }))).toEqual({ ok: true, status: 200 });
    expect((await checkApp(app(), fakeFetch({ [app().url]: 404 }))).ok).toBe(false);
    expect(await checkApp(app(), fakeFetch({}))).toEqual({ ok: false, status: 0, error: 'TypeError' });
  });
  it('writes the report and says what is down', async () => {
    let report;
    const log = vi.fn();
    const list = [app(), app({ slug: 'b', url: 'https://b.io/' })];
    await health([], {
      fetcher: fakeFetch({ [app().url]: 200 }),
      read: async () => ({ apps: list }),
      write: async (r) => (report = r),
      log,
      now: new Date('2026-12-24T05:00:00Z'),
    });
    expect(report).toEqual({
      checked: '2026-12-24',
      apps: { 'demo-app': { ok: true, status: 200, checked: '2026-12-24' }, b: { ok: false, status: 0, error: 'TypeError', checked: '2026-12-24' } },
    });
    expect(log).toHaveBeenCalledWith('Unreachable: b');
    await health([], { fetcher: fakeFetch({ [app().url]: 200 }), read: async () => ({ apps: [app()] }), write: async () => {}, log });
    expect(log).toHaveBeenLastCalledWith('All 1 apps are online.');
    const path = join(await mkdtemp(join(tmpdir(), 'h-')), 'health.json');
    await health([], { fetcher: fakeFetch({}), read: async () => ({ apps: [] }), path, log });
    expect(JSON.parse(await readFile(path, 'utf8')).apps).toEqual({});
  });
});

describe('validate', () => {
  it('passes the real catalog and fails a broken one', async () => {
    const log = vi.fn();
    expect(await validate([], { log })).toBe(0);
    expect(await validate([], { read: async () => ({ apps: [app({ slug: 'X X' })] }), log })).toBe(1);
  });
});
