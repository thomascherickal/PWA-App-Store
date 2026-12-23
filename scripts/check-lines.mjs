import { runIfMain } from './lib/cli.mjs';
import { walk, lineCount, readText } from './lib/files.mjs';

export const LIMIT = 100;
export const CODE = /\.(m?js|cjs|ts)$/;

/** Lists source and test files over the limit (markup, JSON, CSS and Markdown are exempt). */
export async function overLimit(root, limit = LIMIT) {
  const files = (await walk(root)).filter((f) => CODE.test(f));
  const counted = await Promise.all(files.map(async (f) => ({ file: f, lines: lineCount(await readText(root, f)) })));
  return counted.filter((c) => c.lines > limit);
}

export async function main(_argv, { root = process.cwd(), log = console.log } = {}) {
  const bad = await overLimit(root);
  log(bad.length ? `Files over ${LIMIT} lines:\n${bad.map((b) => `  ${b.file}: ${b.lines}`).join('\n')}` : `All code files are ${LIMIT} lines or fewer.`);
  return bad.length ? 1 : 0;
}

runIfMain(import.meta.url, main);
