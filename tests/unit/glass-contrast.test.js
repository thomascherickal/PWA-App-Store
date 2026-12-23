import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { THEMES } from '../../src/themes.js';
import { themeTokens, parseColour, contrast, over } from '../helpers/colour.js';

const read = (f) => readFileSync(join(process.cwd(), 'styles', f), 'utf8');
const tokens = themeTokens(['tokens.css', 'themes.css'].map(read).join('\n'));
const glass = read('glass.css');
const num = (re) => Number(re.exec(glass)[1]);
const alpha = num(/--glass-alpha:\s*([\d.]+)/);
const tint = num(/--glass-tint:\s*([\d.]+)%/) / 100;
const sheens = [...glass.matchAll(/--glass-sheen:\s*([\d.]+)/g)].map((m) => Number(m[1]));
const DARK = new Set([...glass.matchAll(/\[data-theme='([a-z]+)'\]/g)].map((m) => m[1]));
const scale = ([r, g, b, a], k) => [r, g, b, a * k];
const TEXT = ['--ink-primary', '--ink-secondary', '--ink-muted', '--accent-cobalt', '--accent-brass'];
const SOFT = ['--accent-cobalt-soft', '--accent-brass-soft', '--accent-emerald-soft'];

/** Every background a card's text can sit on: tinted page, frosted surface, card tint, then the sheen or not. */
function glassBackgrounds(t, id) {
  const c = (name) => parseColour(t[name]);
  const pages = [c('--bg-canvas'), ...SOFT.map((s) => over(c(s), c('--bg-canvas')))];
  const frosted = pages.map((p) => over([...c('--bg-surface').slice(0, 3), alpha], p));
  const tinted = frosted.flatMap((f) => [f, ...SOFT.map((s) => over(scale(c(s), tint), f))]);
  const sheen = [255, 255, 255, DARK.has(id) ? sheens[1] : sheens[0]];
  return tinted.flatMap((b) => [b, over(sheen, b)]);
}

describe('glass cards keep text readable', () => {
  it('keeps most of the solid surface', () => expect(alpha).toBeGreaterThanOrEqual(0.75));
  describe.each(THEMES.map((th) => th.id))('%s', (id) => {
    const t = tokens[id];
    it.each(TEXT)('%s is at least 4.5:1 on every glass blend', (fg) => {
      const worst = Math.min(...glassBackgrounds(t, id).map((bg) => contrast(parseColour(t[fg]), bg)));
      expect(worst).toBeGreaterThanOrEqual(4.5);
    });
  });
});
