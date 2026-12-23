import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { THEMES } from '../../src/themes.js';
import { themeTokens, parseColour, contrast, over } from '../helpers/colour.js';

const read = (f) => readFileSync(join(process.cwd(), 'styles', f), 'utf8');
const tokens = themeTokens(['tokens.css', 'themes.css'].map(read).join('\n'));
const glow = {};
for (const [, selectors, body] of read('glass.css').matchAll(/([^{}]+)\{([^}]*--glow-1[^}]*)\}/g)) {
  const vars = Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  for (const id of selectors.matchAll(/data-theme='([a-z]+)'/g)) glow[id[1]] = vars;
}
const DIALOG = Number(/\.detail\s*\{\s*--glass-alpha:\s*([\d.]+)/.exec(read('glass-cards.css'))[1]);
const TEXT = ['--ink-primary', '--ink-secondary', '--ink-muted', '--accent-cobalt', '--accent-brass'];
const CARD_TINT = 0.22;
const pct = (v) => parseFloat(v) / 100;
const solid = (hex, a = 1) => [...parseColour(hex).slice(0, 3), a];

/** The page at its strongest: each glow colour at full strength over the canvas, and the bare canvas. */
function pages(t, g) {
  const canvas = parseColour(t['--bg-canvas']);
  return [canvas, ...['--glow-1', '--glow-2', '--glow-3'].map((k) => over(solid(g[k], pct(g['--glow-strength'])), canvas))];
}

/** Every background card text can sit on: glass over each page colour, then a card tint and the sheen or not. */
function cardBackgrounds(t, g, alpha) {
  const glass = pages(t, g).map((p) => over(solid(t['--bg-surface'], alpha), p));
  const tinted = glass.flatMap((b) => [b, ...['--glow-1', '--glow-2'].map((k) => over(solid(g[k], CARD_TINT), b))]);
  return tinted.flatMap((b) => [b, over([255, 255, 255, Number(g['--glass-sheen'])], b)]);
}

const worst = (fg, bgs) => Math.min(...bgs.map((bg) => contrast(parseColour(fg), bg)));

describe('bold glass keeps text readable', () => {
  it('sets glow colours for every look', () => expect(Object.keys(glow).sort()).toEqual(THEMES.map((th) => th.id).sort()));
  describe.each(THEMES.map((th) => th.id))('%s', (id) => {
    const [t, g] = [tokens[id], glow[id]];
    it.each(TEXT)('%s is at least 4.5:1 on every glass card blend', (fg) => {
      expect(worst(t[fg], cardBackgrounds(t, g, Number(g['--glass-alpha'])))).toBeGreaterThanOrEqual(4.5);
    });
    it('chip text on the glass controls panel is at least 4.5:1', () => {
      const panel = pages(t, g).map((p) => over(solid(t['--bg-surface'], Number(g['--glass-alpha'])), p));
      expect(
        worst(
          t['--ink-secondary'],
          panel.map((b) => over(parseColour(t['--accent-cobalt-soft']), b)),
        ),
      ).toBeGreaterThanOrEqual(4.5);
    });
    it('the details panel stays readable over the dimmed page', () => {
      const dimmed = pages(t, g).map((p) => over([0, 0, 0, 0.5], p));
      const bgs = dimmed.map((p) => over(solid(t['--bg-surface'], DIALOG), p));
      expect(worst(t['--ink-secondary'], bgs)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
