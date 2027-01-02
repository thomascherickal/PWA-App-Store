import { runIfMain } from './lib/cli.mjs';
import { walk, readText } from './lib/files.mjs';

export const WORDS_PER_DIAGRAM = 200;
const FENCE = /```mermaid\n([\s\S]*?)```/g;
const EXEMPT = /(^|\/)(AGENTS|CLAUDE|GEMINI|LICENSE|COMMERCIAL-LICENSE)\.md$|^\.github\/|^data\/details\//;

/** Counts prose words, ignoring code fences. */
export const proseWords = (text) =>
  text
    .replace(/```[\s\S]*?```/g, ' ')
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;

/** Coloured diagrams: they set a fill with classDef or style. */
export const colouredDiagrams = (text) => [...text.matchAll(FENCE)].filter((m) => /(classDef|style)\s+\S+.*fill:/.test(m[1])).length;

/** Problems with one Markdown file: too few coloured diagrams for its length. */
export function checkDoc(path, text) {
  const needed = Math.ceil(proseWords(text) / WORDS_PER_DIAGRAM);
  const have = colouredDiagrams(text);
  return have >= needed ? [] : [`${path}: ${have} coloured Mermaid diagram(s), needs ${needed}`];
}

export async function main(_argv, { root = process.cwd(), log = console.log } = {}) {
  const docs = (await walk(root)).filter((f) => f.endsWith('.md') && !EXEMPT.test(f));
  const problems = (await Promise.all(docs.map(async (f) => checkDoc(f, await readText(root, f))))).flat();
  log(problems.length ? problems.join('\n') : `All ${docs.length} docs have enough coloured diagrams.`);
  return problems.length ? 1 : 0;
}

runIfMain(import.meta.url, main);
