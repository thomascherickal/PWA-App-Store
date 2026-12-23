import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runIfMain } from './lib/cli.mjs';
import { walk, lineCount, readText } from './lib/files.mjs';
import { replaceBlock, table } from './lib/markers.mjs';

const GROUPS = [
  ['Tests: E2E (Playwright)', /^tests\/e2e\//],
  ['Tests: unit, integration, smoke, security, performance', /^tests\//],
  ['JavaScript: app (src)', /^src\/.*\.js$|^sw\.js$/],
  ['JavaScript: tooling (scripts, config)', /\.(m?js|cjs)$/],
  ['CSS', /\.css$/],
  ['HTML', /\.html$/],
  ['JSON and manifests', /\.(json|webmanifest)$/],
  ['Markdown', /\.md$/],
  ['YAML (CI)', /\.ya?ml$/],
];
const EXCLUDE = /^(package-lock\.json|feed\.json|rss\.xml|sitemap\.xml)$/;

/** Line counts per group, with group totals and the project total. */
export async function lineReport(root) {
  const files = (await walk(root)).filter((f) => !EXCLUDE.test(f));
  const totals = new Map(GROUPS.map(([name]) => [name, { files: 0, lines: 0 }]));
  for (const file of files) {
    const group = GROUPS.find(([, pattern]) => pattern.test(file));
    if (!group) continue;
    const t = totals.get(group[0]);
    t.files += 1;
    t.lines += lineCount(await readText(root, file));
  }
  const rows = [...totals].filter(([, t]) => t.files).map(([name, t]) => [name, String(t.files), String(t.lines)]);
  const sum = (i) => rows.reduce((n, r) => n + Number(r[i]), 0);
  return table(['Group', 'Files', 'Lines'], [...rows, ['**Total**', `**${sum(1)}**`, `**${sum(2)}**`]]);
}

/** Coverage from coverage/coverage-summary.json, when a coverage run has written it. */
export async function coverageReport(root) {
  try {
    const { total } = JSON.parse(await readFile(join(root, 'coverage', 'coverage-summary.json'), 'utf8'));
    return table(
      ['Measure', 'Covered'],
      ['statements', 'branches', 'functions', 'lines'].map((k) => [k, `${total[k].pct}%`]),
    );
  } catch {
    return '_Run `npm run test:coverage` to fill this in._';
  }
}

export async function main(_argv, { root = process.cwd(), log = console.log, now = new Date() } = {}) {
  const path = join(root, 'metrics.md');
  let doc = await readFile(path, 'utf8');
  doc = replaceBlock(doc, 'lines', `_Updated ${now.toISOString().slice(0, 10)}_\n\n${await lineReport(root)}`);
  doc = replaceBlock(doc, 'coverage', await coverageReport(root));
  await writeFile(path, doc);
  log('metrics.md updated.');
  return 0;
}

runIfMain(import.meta.url, main);
