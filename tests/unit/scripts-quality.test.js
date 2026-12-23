import { describe, it, expect, vi } from 'vitest';
import { mkdtemp, mkdir, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { walk, lineCount } from '../../scripts/lib/files.mjs';
import { replaceBlock, table } from '../../scripts/lib/markers.mjs';
import { main as checkLines, overLimit } from '../../scripts/check-lines.mjs';
import { main as checkMermaid, proseWords, colouredDiagrams, checkDoc } from '../../scripts/check-mermaid.mjs';

const tree = async (files) => {
  const root = await mkdtemp(join(tmpdir(), 'q-'));
  for (const [path, text] of Object.entries(files)) {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), text);
  }
  return root;
};
const diagram = '```mermaid\nflowchart LR\n  A --> B\n  style A fill:#cce3fd\n```';

describe('files and markers', () => {
  it('walks files, skipping vendor folders, and counts lines', async () => {
    const root = await tree({ 'a.js': 'x', 'node_modules/b.js': 'x', 'src/c.js': 'x' });
    expect(await walk(root)).toEqual(['a.js', 'src/c.js']);
    expect(lineCount('')).toBe(0);
    expect(lineCount('a\nb\n')).toBe(2);
  });
  it('replaces or appends marked blocks and builds tables', () => {
    expect(replaceBlock('# T', 'x', 'one')).toBe('# T\n\n<!-- x:start -->\none\n<!-- x:end -->\n');
    expect(replaceBlock('<!-- x:start -->\nold\n<!-- x:end -->', 'x', 'new')).toBe('<!-- x:start -->\nnew\n<!-- x:end -->');
    expect(table(['A', 'B'], [['1', '2']])).toBe('| A | B |\n| --- | --- |\n| 1 | 2 |');
  });
});

describe('check-lines', () => {
  it('flags code files over the limit only', async () => {
    const root = await tree({ 'big.js': 'x\n'.repeat(101), 'ok.mjs': 'x\n', 'big.md': 'x\n'.repeat(500) });
    expect(await overLimit(root)).toEqual([{ file: 'big.js', lines: 101 }]);
    const log = vi.fn();
    expect(await checkLines([], { root, log })).toBe(1);
    expect(await checkLines([], { root: await tree({ 'a.js': 'x' }), log })).toBe(0);
  });
});

describe('check-mermaid', () => {
  it('counts prose words outside code and coloured diagrams', () => {
    expect(proseWords('one two\n```js\nthree four\n```\n- five')).toBe(3);
    expect(colouredDiagrams(`${diagram}\n\`\`\`mermaid\nflowchart LR\nA-->B\n\`\`\``)).toBe(1);
  });
  it('needs one coloured diagram per 200 words', () => {
    expect(checkDoc('a.md', 'word '.repeat(150) + diagram)).toEqual([]);
    expect(checkDoc('a.md', 'word '.repeat(250) + diagram)).toEqual(['a.md: 1 coloured Mermaid diagram(s), needs 2']);
  });
  it('checks every doc except agent files', async () => {
    const log = vi.fn();
    const good = await tree({ 'readme.md': `Hello.\n${diagram}`, 'AGENTS.md': 'word '.repeat(900), '.github/x.md': 'word '.repeat(900) });
    expect(await checkMermaid([], { root: good, log })).toBe(0);
    expect(await checkMermaid([], { root: await tree({ 'readme.md': 'Hello.' }), log })).toBe(1);
  });
});

describe('the repository itself', () => {
  it('keeps every code file within 100 lines', async () => expect(await overLimit(process.cwd())).toEqual([]));
  it('has enough coloured diagrams in its docs', async () => {
    const log = vi.fn();
    expect(await checkMermaid([], { log })).toBe(0);
    expect(await readFile(join(process.cwd(), 'readme.md'), 'utf8')).toContain('Quick start');
  });
});
