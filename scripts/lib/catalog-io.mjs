import { readFile, writeFile } from 'node:fs/promises';
import { validateCatalog } from '../../src/data/schema.js';

export const CATALOG_PATH = new URL('../../data/apps.json', import.meta.url);

export const readCatalog = async (path = CATALOG_PATH) => JSON.parse(await readFile(path, 'utf8'));

/** Writes the catalog only when it is valid, so a bad entry never reaches the store. */
export async function writeCatalog(catalog, path = CATALOG_PATH) {
  const errors = validateCatalog(catalog);
  if (errors.length) throw new Error(`Catalog is invalid:\n${errors.join('\n')}`);
  await writeFile(path, `${JSON.stringify(catalog, null, 2)}\n`);
}

/** Adds an entry, refusing duplicates by repo or slug. Never removes anything. */
export function addEntry(catalog, entry) {
  const clash = catalog.apps.find((a) => a.repo.toLowerCase() === entry.repo.toLowerCase() || a.slug === entry.slug);
  if (clash) return { catalog, added: false, reason: `${entry.repo} is already listed as "${clash.name}"` };
  return { catalog: { ...catalog, apps: [...catalog.apps, entry] }, added: true };
}

/** Today's date as YYYY-MM-DD. */
export const isoDay = (date = new Date()) => date.toISOString().slice(0, 10);
