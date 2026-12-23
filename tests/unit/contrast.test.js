import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { THEMES } from '../../src/themes.js';
import { themeTokens, parseColour, contrast, over } from '../helpers/colour.js';

const css = ['tokens.css', 'themes.css'].map((f) => readFileSync(join(process.cwd(), 'styles', f), 'utf8')).join('\n');
const tokens = themeTokens(css);
const TEXT = ['--ink-primary', '--ink-secondary', '--ink-muted', '--accent-cobalt', '--accent-emerald', '--accent-crimson', '--accent-brass'];
const SURFACES = ['--bg-canvas', '--bg-surface', '--bg-elevated'];

describe('the six looks', () => {
  it('define every look the picker offers', () => expect(Object.keys(tokens).sort()).toEqual(THEMES.map((t) => t.id).sort()));

  describe.each(THEMES.map((t) => t.id))('%s', (id) => {
    const t = tokens[id];
    const solid = (name) => parseColour(t[name]);
    it.each(TEXT.flatMap((fg) => SURFACES.map((bg) => [fg, bg])))('%s on %s is at least 4.5:1', (fg, bg) => {
      expect(contrast(solid(fg), solid(bg))).toBeGreaterThanOrEqual(4.5);
    });
    it('primary buttons and icon initials are readable', () => {
      expect(contrast(solid('--btn-primary-ink'), solid('--accent-brass'))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(solid('--btn-cobalt-ink'), solid('--accent-cobalt'))).toBeGreaterThanOrEqual(4.5);
    });
    it('control borders are at least 3:1', () => {
      for (const bg of SURFACES) expect(contrast(solid('--border-control'), solid(bg))).toBeGreaterThanOrEqual(3);
    });
    it('the soft cobalt chip keeps text readable', () => {
      const chip = over(parseColour(t['--accent-cobalt-soft']), solid('--bg-surface'));
      expect(contrast(solid('--ink-secondary'), chip)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
