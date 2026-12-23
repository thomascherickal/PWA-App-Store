import { runIfMain } from './lib/cli.mjs';
import { createGitHub } from './lib/github.mjs';
import { entryForRepo } from './lib/inspect.mjs';
import { readCatalog, writeCatalog, addEntry, isoDay } from './lib/catalog-io.mjs';

/** Repos worth checking: not forks, not archived, not this store, and not already listed. */
export function candidates(repos, catalog, self = 'PWA-App-Store') {
  const listed = new Set(catalog.apps.map((a) => a.repo.toLowerCase()));
  return repos.filter((r) => !r.fork && !r.archived && r.has_pages && r.name !== self && !listed.has(r.name.toLowerCase()));
}

/** Finds new installable PWAs in the owner's repos; with --write, adds them to the catalog. */
export async function main(
  argv,
  { gh = createGitHub(), owner = 'thomascherickal', log = console.log, read = readCatalog, write = writeCatalog, today = isoDay() } = {},
) {
  const includeWeb = argv.includes('--include-web-apps');
  let catalog = await read();
  const found = [];
  for (const repo of candidates(await gh.listRepos(owner), catalog)) {
    const entry = await entryForRepo(gh, owner, repo, today);
    if (!entry || (!entry.pwa && !includeWeb)) continue;
    const result = addEntry(catalog, entry);
    if (result.added) ((catalog = result.catalog), found.push(entry));
  }
  log(found.length ? `Found ${found.length} new app(s): ${found.map((e) => e.name).join(', ')}` : 'No new apps found.');
  if (found.length && argv.includes('--write')) await write(catalog);
  return 0;
}

runIfMain(import.meta.url, main);
