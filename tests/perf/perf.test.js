// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { filterApps } from '../../src/search.js';
import { appGrid } from '../../src/ui/grid.js';
import { SHELL } from '../../src/sw-core.js';
import { app } from '../helpers/fixtures.js';
import { uiCtx } from '../helpers/ui.js';

const many = (n) =>
  Array.from({ length: n }, (_, i) =>
    app({ slug: `app-${i}`, name: `App ${i} ${i % 7 ? 'budget' : 'resume'}`, repo: `r${i}`, updated: `2026-12-${String((i % 28) + 1).padStart(2, '0')}` }),
  );
// Best of three runs, so one slow moment on a shared CI runner (JIT warm-up, GC) doesn't fail the budget.
const time = (fn) =>
  Math.min(
    ...[0, 1, 2].map(() => {
      const start = performance.now();
      fn();
      return performance.now() - start;
    }),
  );

describe('performance budgets', () => {
  it('searches 5,000 apps in under 100 ms', () => {
    const list = many(5000);
    expect(time(() => filterApps(list, { query: 'bud ap', sort: 'updated' }))).toBeLessThan(100);
  });
  it('renders 500 cards in under 500 ms', () => {
    const list = many(500);
    expect(time(() => appGrid(list, uiCtx()))).toBeLessThan(500);
  });
  it('keeps the code and styles the store downloads under 120 KB', () => {
    const bytes = SHELL.filter((f) => /\.(js|css|html|webmanifest)$/.test(f)).reduce((n, f) => n + statSync(join(process.cwd(), f)).size, 0);
    expect(bytes).toBeLessThan(120 * 1024);
  });
});
