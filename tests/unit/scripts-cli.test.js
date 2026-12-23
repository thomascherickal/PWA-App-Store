import { describe, it, expect, vi } from 'vitest';
import { main as addApp, parseArgs, USAGE } from '../../scripts/add-app.mjs';
import { main as discover, candidates } from '../../scripts/discover.mjs';
import { app, fakeGh } from '../helpers/fixtures.js';

const pwaFiles = (name) => ({
  'index.html': `<title>${name}</title><link rel="manifest" href="m.json"><script>navigator.serviceWorker.register('sw.js')</script>`,
  'm.json': `{"name":"${name}","description":"Nice."}`,
});
const deps = (extra = {}) => {
  const out = { log: vi.fn(), written: null };
  return Object.assign(out, {
    read: async () => ({ owner: 'o', apps: [app()] }),
    write: async (c) => (out.written = c),
    today: '2026-12-24',
    owner: 'o',
    ...extra,
  });
};

describe('add-app', () => {
  it('parses arguments', () => {
    expect(parseArgs(['r', '--category', 'Career', '--tags', 'a, b,', '--dry-run'])).toEqual({ repo: 'r', category: 'Career', tags: ['a', 'b'], dryRun: true });
    expect(parseArgs(['--tags'])).toMatchObject({ tags: undefined, repo: null });
    expect(parseArgs(['a', 'b']).repo).toBe('a');
  });
  it('shows usage, and refuses unknown repos, non-apps and duplicates', async () => {
    const gh = fakeGh({ new: pwaFiles('New') }, [{ name: 'new' }, { name: 'empty' }, { name: 'Demo-App' }]);
    const d = deps({ gh });
    expect(await addApp([], d)).toBe(2);
    expect(d.log).toHaveBeenCalledWith(USAGE);
    expect(await addApp(['missing'], d)).toBe(1);
    expect(await addApp(['empty'], d)).toBe(1);
    const dup = deps({ gh: fakeGh({ 'Demo-App': pwaFiles('Dup') }, [{ name: 'Demo-App' }]) });
    expect(await addApp(['Demo-App'], dup)).toBe(1);
    expect(dup.log.mock.calls.at(-1)[0]).toContain('already listed');
  });
  it('adds an app with overrides, or only previews on a dry run', async () => {
    const gh = fakeGh({ new: pwaFiles('New') }, [{ name: 'new' }]);
    const dry = deps({ gh });
    expect(await addApp(['new', '--dry-run'], dry)).toBe(0);
    expect(dry.written).toBeNull();
    const real = deps({ gh });
    expect(await addApp(['new', '--category', 'Career', '--tags', 'x'], real)).toBe(0);
    expect(real.written.apps.at(-1)).toMatchObject({ slug: 'new', category: 'Career', tags: ['x'], pwa: true });
    const web = deps({ gh: fakeGh({ site: { 'index.html': '<title>Site</title>' } }, [{ name: 'site' }]) });
    expect(await addApp(['site'], web)).toBe(0);
    expect(web.log.mock.calls.at(-1)[0]).toContain('(web app)');
  });
});

describe('discover', () => {
  const repos = [
    { name: 'new', has_pages: true },
    { name: 'web', has_pages: true },
    { name: 'fork', fork: true, has_pages: true },
    { name: 'Demo-App', has_pages: true },
    { name: 'none', has_pages: true },
    { name: 'PWA-App-Store', has_pages: true },
    { name: 'nopages' },
  ];
  const gh = fakeGh({ new: pwaFiles('New'), web: { 'index.html': '<title>Web</title>' } }, repos);
  it('skips forks, listed repos, this store and repos without Pages', () => {
    expect(candidates(repos, { apps: [app()] }).map((r) => r.name)).toEqual(['new', 'web', 'none']);
  });
  it('finds new PWAs and writes only with --write', async () => {
    const d = deps({ gh });
    await discover([], d);
    expect(d.written).toBeNull();
    expect(d.log).toHaveBeenCalledWith('Found 1 new app(s): New');
    await discover(['--write', '--include-web-apps'], d);
    expect(d.written.apps.map((a) => a.slug)).toEqual(['demo-app', 'new', 'web']);
  });
  it('reports when nothing is new, and skips clashing slugs', async () => {
    const d = deps({ gh: fakeGh({ Demo_App: pwaFiles('X') }, [{ name: 'Demo_App', has_pages: true }]) });
    await discover(['--write'], d);
    expect(d.log).toHaveBeenCalledWith('No new apps found.');
    expect(d.written).toBeNull();
  });
});
