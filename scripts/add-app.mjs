import { runIfMain } from './lib/cli.mjs';
import { createGitHub } from './lib/github.mjs';
import { entryForRepo } from './lib/inspect.mjs';
import { readCatalog, writeCatalog, addEntry, isoDay } from './lib/catalog-io.mjs';

export const USAGE = 'Usage: npm run add-app -- <repo> [--category "Career"] [--tags a,b] [--dry-run]';

/** Parses "<repo> --category X --tags a,b --dry-run". */
export function parseArgs(argv) {
  const opts = { repo: null, category: null, tags: null, dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--category') opts.category = argv[++i];
    else if (arg === '--tags')
      opts.tags = argv[++i]
        ?.split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    else if (!opts.repo) opts.repo = arg;
  }
  return opts;
}

/** Adds one repo to the catalog. Returns an exit code. */
export async function main(
  argv,
  { gh = createGitHub(), owner = 'thomascherickal', log = console.log, read = readCatalog, write = writeCatalog, today = isoDay() } = {},
) {
  const opts = parseArgs(argv);
  if (!opts.repo) return (log(USAGE), 2);
  const repo = await gh.getRepo(owner, opts.repo);
  if (!repo) return (log(`No repo named ${owner}/${opts.repo} was found.`), 1);
  const entry = await entryForRepo(gh, owner, repo, today);
  if (!entry) return (log(`${opts.repo} has no index.html, so it is not a web app.`), 1);
  if (opts.category) entry.category = opts.category;
  if (opts.tags) entry.tags = opts.tags;
  const result = addEntry(await read(), entry);
  if (!result.added) return (log(result.reason), 1);
  log(JSON.stringify(entry, null, 2));
  if (opts.dryRun) return (log('Dry run: nothing was written.'), 0);
  await write(result.catalog);
  log(`Added ${entry.name} (${entry.pwa ? 'installable PWA' : 'web app'}). Run npm run feeds to refresh the feeds.`);
  return 0;
}

runIfMain(import.meta.url, main);
