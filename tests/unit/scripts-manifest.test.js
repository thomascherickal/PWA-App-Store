import { describe, it, expect } from 'vitest';
import { manifestHref, registersWorker, slugify, guessCategory, pickIcon, describe as describePage, entryFor } from '../../scripts/lib/manifest.mjs';

describe('manifest helpers', () => {
  it('finds the manifest link in any attribute order', () => {
    expect(manifestHref('<link rel="manifest" href="manifest.json">')).toBe('manifest.json');
    expect(manifestHref("<link href='./m.webmanifest' rel=manifest>")).toBe('./m.webmanifest');
    expect(manifestHref('<link rel="manifest">')).toBeNull();
    expect(manifestHref('<link rel="icon" href="x">')).toBeNull();
    expect(manifestHref()).toBeNull();
  });
  it('spots service worker registration', () => {
    expect(registersWorker("navigator.serviceWorker.register('sw.js')")).toBe(true);
    expect(registersWorker('serviceWorker . register (')).toBe(true);
    expect(registersWorker()).toBe(false);
  });
  it('slugifies repo names', () => {
    expect(slugify('Budget-Tracker')).toBe('budget-tracker');
    expect(slugify('LinkedInScoreApp')).toBe('linked-in-score-app');
    expect(slugify('--Top 10 AI--')).toBe('top-10-ai');
  });
  it.each([
    ['monthly budget', 'Finance'],
    ['resume builder', 'Career'],
    ['an AI helper', 'AI Tools'],
    ['newsletter writer', 'Content'],
    ['learning roadmap', 'Learning'],
    ['habit tracker', 'Productivity'],
    ['calculator', 'Utilities'],
  ])('guesses %s -> %s', (text, category) => expect(guessCategory(text)).toBe(category));
  it('picks the 192px icon, else the largest, as an absolute URL', () => {
    const base = 'https://x.github.io/App/';
    expect(
      pickIcon(
        [
          { src: 'a.png', sizes: '512x512' },
          { src: 'b.png', sizes: '192x192' },
        ],
        base,
      ),
    ).toBe(`${base}b.png`);
    expect(
      pickIcon(
        [
          { src: 'a.svg', sizes: 'any' },
          { src: 'c.png', sizes: '96x96' },
        ],
        base,
      ),
    ).toBe(`${base}c.png`);
    expect(pickIcon([{ src: 'a.svg' }], base)).toBe(`${base}a.svg`);
    expect(pickIcon(undefined, base)).toBeUndefined();
  });
});

describe('entries', () => {
  const url = 'https://x.github.io/My-App/';
  it('prefers the manifest', () => {
    const manifest = {
      name: 'My App',
      description: 'Does things. Very well.',
      categories: ['Finance', 'Utilities'],
      icons: [{ src: 'i.png', sizes: '192x192' }],
    };
    const entry = entryFor({ repo: 'My-App', url, manifest, today: '2026-12-24' });
    expect(entry).toMatchObject({
      slug: 'my-app',
      name: 'My App',
      tagline: 'Does things.',
      category: 'Finance',
      tags: ['finance', 'utilities'],
      pwa: true,
      icon: `${url}i.png`,
      added: '2026-12-24',
    });
  });
  it('falls back to the page, then the repo description, then the name', () => {
    const html = '<title> Page Title </title><meta name="description" content="From meta.">';
    expect(describePage({ repo: 'r', html })).toEqual({ name: 'Page Title', summary: 'From meta.' });
    expect(describePage({ repo: 'my_repo-name', description: 'Repo text.' })).toEqual({ name: 'my repo name', summary: 'Repo text.' });
    expect(describePage({ repo: 'x' }).summary).toBe('x by Thomas Cherickal.');
    const entry = entryFor({ repo: 'Resume-Tool', url, html: '<title>Resume Tool</title>', today: '2026-12-24' });
    expect(entry.pwa).toBe(false);
    expect(entry.category).toBe('Career');
    expect('icon' in entry).toBe(false);
    expect(entry.tags).toEqual([]);
  });
});
