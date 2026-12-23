import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runIfMain } from './lib/cli.mjs';
import { replaceBlock, table } from './lib/markers.mjs';

export const SLOW_MS = 500;
export const SUITE_LIMIT_MS = 30 * 60 * 1000;

/** Per-file timings from Vitest's JSON reporter, slowest first, with slow tests flagged. */
export function timingTable(report) {
  const files = report.testResults.map((f) => ({
    file: f.name.replace(/^.*?\/tests\//, 'tests/'),
    ms: Math.round(f.endTime - f.startTime),
    tests: f.assertionResults.length,
  }));
  files.sort((a, b) => b.ms - a.ms);
  const total = files.reduce((n, f) => n + f.ms, 0);
  const rows = files.map((f) => [f.file, String(f.tests), `${f.ms} ms`, f.ms > SLOW_MS ? 'slow' : 'ok']);
  return { total, markdown: table(['Test file', 'Tests', 'Time', 'Flag'], rows) };
}

export async function main(_argv, { root = process.cwd(), log = console.log, now = new Date() } = {}) {
  const report = JSON.parse(await readFile(join(root, 'reports', 'vitest.json'), 'utf8'));
  const { total, markdown } = timingTable(report);
  const verdict = total <= SUITE_LIMIT_MS ? 'within' : 'OVER';
  const body = `_Updated ${now.toISOString().slice(0, 10)}: ${report.numTotalTests} tests in ${total} ms, ${verdict} the 30-minute limit._\n\n${markdown}`;
  const path = join(root, 'test-time-report.md');
  await writeFile(path, replaceBlock(await readFile(path, 'utf8'), 'timings', body));
  log(`test-time-report.md updated (${total} ms).`);
  return total <= SUITE_LIMIT_MS ? 0 : 1;
}

runIfMain(import.meta.url, main);
