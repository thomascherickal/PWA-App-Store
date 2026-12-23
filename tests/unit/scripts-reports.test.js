import { describe, it, expect, vi } from 'vitest';
import { mkdtemp, mkdir, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { main as metrics, lineReport, coverageReport } from '../../scripts/update-metrics.mjs';
import { main as times, timingTable, SUITE_LIMIT_MS } from '../../scripts/update-test-times.mjs';

const tree = async (files) => {
  const root = await mkdtemp(join(tmpdir(), 'r-'));
  for (const [path, text] of Object.entries(files)) {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), text);
  }
  return root;
};
const summary = { total: Object.fromEntries(['statements', 'branches', 'functions', 'lines'].map((k) => [k, { pct: 100 }])) };
const vitestReport = (ms) => ({
  numTotalTests: 3,
  testResults: [
    { name: '/x/tests/unit/a.test.js', startTime: 0, endTime: ms, assertionResults: [{}, {}] },
    { name: '/x/tests/unit/b.test.js', startTime: 0, endTime: 10, assertionResults: [{}] },
  ],
});

describe('update-metrics', () => {
  it('groups line counts with totals', async () => {
    const root = await tree({
      'src/a.js': 'a\nb\n',
      'tests/e2e/x.spec.js': 'x\n',
      'tests/unit/u.test.js': 'x\n',
      'scripts/s.mjs': 'x\n',
      'a.css': 'x\n',
      'index.html': 'x\n',
      'd.json': '{}\n',
      'r.md': 'x\n',
      '.github/w.yml': 'x\n',
      'package-lock.json': 'x\n',
      'icon.png': 'x',
    });
    const report = await lineReport(root);
    expect(report).toContain('| JavaScript: app (src) | 1 | 2 |');
    expect(report).toContain('| **Total** | **9** | **10** |');
    expect(report).not.toContain('package-lock');
  });
  it('reads coverage when present', async () => {
    expect(await coverageReport(await tree({}))).toContain('npm run test:coverage');
    expect(await coverageReport(await tree({ 'coverage/coverage-summary.json': JSON.stringify(summary) }))).toContain('| branches | 100% |');
  });
  it('rewrites metrics.md in place', async () => {
    const root = await tree({ 'metrics.md': '# Metrics\n', 'src/a.js': 'x\n' });
    await metrics([], { root, log: vi.fn(), now: new Date('2026-12-24T00:00:00Z') });
    const doc = await readFile(join(root, 'metrics.md'), 'utf8');
    expect(doc).toContain('_Updated 2026-12-24_');
    expect(doc).toContain('<!-- coverage:start -->');
  });
});

describe('update-test-times', () => {
  it('sorts files slowest first and flags slow ones', () => {
    const { total, markdown } = timingTable(vitestReport(900));
    expect(total).toBe(910);
    expect(markdown.split('\n')[2]).toBe('| tests/unit/a.test.js | 2 | 900 ms | slow |');
    expect(markdown).toContain('| tests/unit/b.test.js | 1 | 10 ms | ok |');
  });
  it('writes the report and fails past the 30-minute limit', async () => {
    const root = await tree({ 'test-time-report.md': '# Times\n', 'reports/vitest.json': JSON.stringify(vitestReport(50)) });
    expect(await times([], { root, log: vi.fn(), now: new Date('2026-12-24T00:00:00Z') })).toBe(0);
    expect(await readFile(join(root, 'test-time-report.md'), 'utf8')).toContain('3 tests in 60 ms, within');
    await writeFile(join(root, 'reports/vitest.json'), JSON.stringify(vitestReport(SUITE_LIMIT_MS + 1)));
    expect(await times([], { root, log: vi.fn() })).toBe(1);
  });
});
