import { runIfMain } from './lib/cli.mjs';
import { writeFile } from 'node:fs/promises';
import { readCatalog } from './lib/catalog-io.mjs';
import { jsonFeed, rss, sitemap, llmsTxt } from './lib/feeds.mjs';

const ROOT = new URL('../', import.meta.url);

/** Writes feed.json, rss.xml, sitemap.xml and llms.txt next to index.html. */
export async function main(_argv, { read = readCatalog, root = ROOT, write = (name, text) => writeFile(new URL(name, root), text), log = console.log } = {}) {
  const { apps } = await read();
  await write('feed.json', `${JSON.stringify(jsonFeed(apps), null, 2)}\n`);
  await write('rss.xml', rss(apps));
  await write('sitemap.xml', sitemap(apps));
  await write('llms.txt', llmsTxt(apps));
  log(`Wrote feeds for ${apps.length} apps.`);
  return 0;
}

runIfMain(import.meta.url, main);
