import { describe, it, expect, vi } from 'vitest';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addEntry, isoDay, readCatalog, writeCatalog } from '../../scripts/lib/catalog-io.mjs';
import { runIfMain } from '../../scripts/lib/cli.mjs';
import { app } from '../helpers/fixtures.js';

describe('catalog io and cli', () => {
  it('adds without removing and refuses duplicates', () => {
    const catalog = { apps: [app()] };
    expect(addEntry(catalog, app({ slug: 'x', repo: 'demo-app' })).added).toBe(false);
    expect(addEntry(catalog, app({ slug: 'x', repo: 'X' })).catalog.apps).toHaveLength(2);
    expect(isoDay(new Date('2026-12-24T10:00:00Z'))).toBe('2026-12-24');
    expect(isoDay()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it('reads, writes valid catalogs and refuses invalid ones', async () => {
    const path = join(await mkdtemp(join(tmpdir(), 'cat-')), 'apps.json');
    await writeCatalog({ apps: [app()] }, path);
    expect((await readCatalog(path)).apps).toHaveLength(1);
    await expect(writeCatalog({ apps: [app({ url: 'http://x' })] }, path)).rejects.toThrow('Catalog is invalid');
    expect(JSON.parse(await readFile(path, 'utf8')).apps[0].url).toContain('https');
    expect((await readCatalog()).apps.length).toBeGreaterThan(0);
  });
  it('runs main only for the started script and reports failures', async () => {
    const exit = vi.fn();
    expect(runIfMain('file:///a.mjs', vi.fn(), { argv: ['node'] })).toBe(false);
    expect(runIfMain('file:///a.mjs', vi.fn(), { argv: ['node', '/b.mjs'] })).toBe(false);
    expect(runIfMain('file:///a.mjs', async () => 3, { argv: ['node', '/a.mjs'], exit })).toBe(true);
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    runIfMain(
      'file:///a.mjs',
      async () => {
        throw new Error('boom');
      },
      { argv: ['node', '/a.mjs', 'x'], exit },
    );
    await new Promise((r) => setTimeout(r));
    expect(exit.mock.calls).toEqual([[3], [1]]);
    expect(err).toHaveBeenCalledWith('boom');
  });
});
