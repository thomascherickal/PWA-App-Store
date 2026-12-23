import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

export const IGNORED = new Set(['node_modules', '.git', 'coverage', 'playwright-report', 'test-results', '.jscpd-report']);

/** Every file under root (relative paths, sorted), skipping build and vendor folders. */
export async function walk(root, dir = root) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.filter((e) => !IGNORED.has(e.name)).map((e) => (e.isDirectory() ? walk(root, join(dir, e.name)) : [relative(root, join(dir, e.name))])),
  );
  return nested.flat().sort();
}

export const lineCount = (text) => (text === '' ? 0 : text.replace(/\n$/, '').split('\n').length);

export const readText = (root, path) => readFile(join(root, path), 'utf8');
