import { describe, it, expect } from 'vitest';
import { validateApp, validateCatalog, isHttpsUrl, CATEGORIES } from '../../src/data/schema.js';
import { app } from '../helpers/fixtures.js';

describe('isHttpsUrl', () => {
  it('accepts https and rejects everything else', () => {
    expect(isHttpsUrl('https://a.b/')).toBe(true);
    expect(isHttpsUrl('http://a.b/')).toBe(false);
    expect(isHttpsUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpsUrl('not a url')).toBe(false);
    expect(isHttpsUrl(42)).toBe(false);
  });
});

describe('validateApp', () => {
  it('passes a complete entry', () => expect(validateApp(app())).toEqual([]));
  it('passes an entry without optional icon and tags', () => {
    const { icon: _i, tags: _t, ...bare } = app();
    expect(validateApp(bare)).toEqual([]);
  });
  it('rejects non-objects', () => expect(validateApp(null, 3)).toEqual(['apps[3] must be an object']));
  it('lists every missing field and stops there', () => {
    const errors = validateApp({ name: 'x' });
    expect(errors).toContain('apps[0].slug is required');
    expect(errors).toHaveLength(9);
  });
  it.each([
    [{ slug: 'Bad Slug' }, 'slug must be kebab-case'],
    [{ name: '  ' }, 'name must be text'],
    [{ tagline: 5 }, 'tagline must be text'],
    [{ url: 'http://x.y/' }, 'url must be an https URL'],
    [{ icon: 'data:x' }, 'icon must be an https URL'],
    [{ category: 'Games' }, 'category must be one of'],
    [{ pwa: 'yes' }, 'pwa must be true or false'],
    [{ tags: 'a,b' }, 'tags must be a list of text'],
    [{ tags: [1] }, 'tags must be a list of text'],
    [{ summary: '' }, 'summary must be text'],
    [{ summary: 5 }, 'summary must be text'],
    [{ updated: '23/12/2026' }, 'updated must be YYYY-MM-DD'],
    [{ added: '' }, 'added must be YYYY-MM-DD'],
  ])('rejects %o', (patch, message) => {
    expect(validateApp(app(patch)).join('\n')).toContain(message);
  });
  it('knows the categories', () => expect(CATEGORIES).toContain('Career'));
});

describe('validateCatalog', () => {
  it('needs an apps list', () => {
    expect(validateCatalog(null)).toEqual(['catalog.apps must be a list']);
    expect(validateCatalog({ apps: 'x' })).toEqual(['catalog.apps must be a list']);
  });
  it('finds duplicate slugs and repos', () => {
    const errors = validateCatalog({ apps: [app(), app()] });
    expect(errors).toEqual(['duplicate slug: demo-app', 'duplicate repo: Demo-App']);
  });
  it('skips duplicate checks for entries missing the key', () => {
    expect(validateCatalog({ apps: [null, {}] })).toContain('apps[0] must be an object');
  });
  it('accepts the real catalog', async () => {
    const { readFile } = await import('node:fs/promises');
    const catalog = JSON.parse(await readFile(new URL('../../data/apps.json', import.meta.url), 'utf8'));
    expect(validateCatalog(catalog)).toEqual([]);
  });
});
