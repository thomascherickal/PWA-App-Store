// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { screenshotStrip, SHOT_SIZES } from '../../src/ui/screenshots.js';
import { appDetail } from '../../src/ui/detail.js';
import { validateApp, SHOT_FORMS } from '../../src/data/schema.js';
import { route, SHELL } from '../../src/sw-core.js';
import { app } from '../helpers/fixtures.js';
import { uiCtx } from '../helpers/ui.js';

const shots = [
  { src: 'screenshots/demo-app/desktop.webp', alt: 'Desktop view', form: 'wide' },
  { src: 'screenshots/demo-app/mobile.webp', alt: 'Phone view', form: 'narrow' },
];
const ctx = () => uiCtx({ fetcher: async () => ({ ok: false }) });

describe('screenshot strip', () => {
  it('renders nothing for apps without screenshots', () => {
    expect(screenshotStrip(undefined)).toBeNull();
    expect(screenshotStrip([])).toBeNull();
    const panel = appDetail(app(), ctx());
    expect(panel.querySelector('.shots')).toBeNull();
    expect(panel.textContent).not.toContain('Screenshots');
  });
  it('lazy-loads each image with its size and alt text, opening full size in a new tab', () => {
    const strip = screenshotStrip(shots);
    expect(strip.querySelector('h3').textContent).toBe('Screenshots');
    expect(strip.querySelector('.shots__strip').getAttribute('tabindex')).toBe('0');
    const imgs = [...strip.querySelectorAll('img')];
    expect(imgs.map((i) => [i.getAttribute('width'), i.getAttribute('height')])).toEqual([
      ['1280', '800'],
      ['390', '844'],
    ]);
    for (const [i, img] of imgs.entries()) {
      expect(['alt', 'loading', 'decoding'].map((a) => img.getAttribute(a))).toEqual([shots[i].alt, 'lazy', 'async']);
      const link = img.closest('a');
      expect(link.getAttribute('href')).toBe(shots[i].src);
      expect(link).toMatchObject({ target: '_blank', rel: 'noopener noreferrer' });
    }
    expect(strip.querySelector('.shots__item--narrow')).not.toBeNull();
  });
  it('appears in the details panel before the long description', () => {
    const panel = appDetail(app({ screenshots: shots }), ctx());
    expect(panel.querySelectorAll('.shots img')).toHaveLength(2);
    expect(panel.querySelector('.shots').nextElementSibling.className).toBe('detail__long');
  });
  it('has a size for every allowed form', () => expect(Object.keys(SHOT_SIZES)).toEqual([...SHOT_FORMS]));
});

describe('screenshot schema', () => {
  it('accepts entries with and without screenshots', () => {
    expect(validateApp(app({ screenshots: shots }))).toEqual([]);
    expect(validateApp(app({ screenshots: [] }))).toEqual([]);
    expect(validateApp(app())).toEqual([]);
  });
  it.each([
    [{ screenshots: 'a.webp' }, 'screenshots must be a list'],
    [{ screenshots: [null] }, 'screenshots[0] must be an object'],
    [{ screenshots: [{ ...shots[0], src: 'https://evil.example/x.webp' }] }, 'screenshots[0].src must be'],
    [{ screenshots: [{ ...shots[0], src: 'screenshots/../x.webp' }] }, 'screenshots[0].src must be'],
    [{ screenshots: [{ ...shots[0], src: 42 }] }, 'screenshots[0].src must be'],
    [{ screenshots: [shots[0], { ...shots[1], alt: ' ' }] }, 'screenshots[1].alt must be text'],
    [{ screenshots: [{ ...shots[0], form: 'square' }] }, 'screenshots[0].form must be wide or narrow'],
  ])('rejects %o', (patch, message) => expect(validateApp(app(patch)).join('\n')).toContain(message));
});

describe('screenshots in the real catalog and the service worker', () => {
  const catalog = JSON.parse(readFileSync(join(process.cwd(), 'data/apps.json'), 'utf8'));
  it('Uriel and the Newsletter Creator each have a wide and a narrow screenshot that exist', () => {
    for (const slug of ['uriel', 'custom-newsletter-creator']) {
      const entry = catalog.apps.find((a) => a.slug === slug);
      expect(entry.screenshots.map((s) => s.form)).toEqual(['wide', 'narrow']);
      for (const s of entry.screenshots) expect(existsSync(join(process.cwd(), s.src)), s.src).toBe(true);
    }
  });
  it('are not precached but are runtime-cached as same-origin files', () => {
    expect(SHELL.some((f) => f.startsWith('screenshots/'))).toBe(false);
    expect(route({ url: 'https://a.io/screenshots/uriel/desktop.webp', method: 'GET' }, 'https://a.io')).toBe('cache');
  });
});
