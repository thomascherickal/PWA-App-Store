import { runIfMain } from './lib/cli.mjs';
import { readCatalog } from './lib/catalog-io.mjs';
import { validateCatalog } from '../src/data/schema.js';

/** Fails when data/apps.json breaks any catalog rule. */
export async function main(_argv, { read = readCatalog, log = console.log } = {}) {
  const errors = validateCatalog(await read());
  log(errors.length ? `Catalog problems:\n${errors.join('\n')}` : 'Catalog is valid.');
  return errors.length ? 1 : 0;
}

runIfMain(import.meta.url, main);
