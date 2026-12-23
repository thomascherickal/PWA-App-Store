import { describe, it, expect } from 'vitest';
import { score, subsequence, filterApps, categoryCounts, SORT_KEYS } from '../../src/search.js';
import { apps, app } from '../helpers/fixtures.js';

describe('subsequence', () => {
  it('matches letters in order', () => {
    expect(subsequence('sbg', 'sovereign budget')).toBe(true);
    expect(subsequence('zz', 'budget')).toBe(false);
  });
});

describe('score', () => {
  it('gives every app a score for an empty query', () => expect(score(app(), '  ')).toBe(1));
  it('ranks prefix over substring over fuzzy name match', () => {
    const a = app({ name: 'Budget' });
    expect(score(a, 'bud')).toBeGreaterThan(score(a, 'dge'));
    expect(score(app({ name: 'Sovereign Budget' }), 'svb')).toBe(10);
  });
  it('ignores case and accents and searches tags', () => {
    expect(score(app({ name: 'Résumé' }), 'resume')).toBeGreaterThan(0);
    expect(score(app(), 'OFFLINE')).toBeGreaterThan(0);
  });
  it('needs every word to match', () => expect(score(app(), 'demo unicorn')).toBe(0));
  it('does not fuzzy-match short words or other fields', () => expect(score(app(), 'xq')).toBe(0));
  it('copes with missing fields', () => expect(score({ name: 'A' }, 'a')).toBeGreaterThan(0));
});

describe('filterApps', () => {
  const list = apps();
  const names = (r) => r.map((a) => a.slug);
  it('returns all apps by best match, ties by name', () => expect(names(filterApps(list))).toEqual(['resume', 'demo-app', 'budget']));
  it('filters by category, PWA status and favourites', () => {
    expect(names(filterApps(list, { category: 'Finance' }))).toEqual(['budget']);
    expect(names(filterApps(list, { pwaOnly: true }))).not.toContain('resume');
    expect(names(filterApps(list, { favorites: ['budget'] }))).toEqual(['budget']);
  });
  it('sorts by name, updated and added', () => {
    expect(names(filterApps(list, { sort: 'name' }))).toEqual(['resume', 'demo-app', 'budget']);
    expect(names(filterApps(list, { sort: 'updated' }))).toEqual(['resume', 'demo-app', 'budget']);
    expect(names(filterApps(list, { sort: 'added' }))).toEqual(['resume', 'demo-app', 'budget']);
  });
  it('breaks date ties by name and falls back for an unknown sort', () => {
    const twins = [app({ slug: 'b', name: 'B' }), app({ slug: 'a', name: 'A' })];
    expect(names(filterApps(twins, { sort: 'updated' }))).toEqual(['a', 'b']);
    expect(names(filterApps(twins, { sort: 'added' }))).toEqual(['a', 'b']);
    expect(names(filterApps(twins, { sort: 'bogus' }))).toHaveLength(2);
  });
  it('ranks better matches first', () => expect(names(filterApps(list, { query: 'budget' }))).toEqual(['budget']));
  it('lists the sort keys', () => expect(SORT_KEYS).toEqual(['relevance', 'name', 'updated', 'added']));
});

describe('categoryCounts', () => {
  it('counts apps per category in catalog order', () => {
    expect(categoryCounts([...apps(), app({ slug: 'x', category: 'Finance' })])).toEqual([
      { name: 'Productivity', count: 1 },
      { name: 'Finance', count: 2 },
      { name: 'Career', count: 1 },
    ]);
  });
});
