import { runIfMain } from './lib/cli.mjs';
import { writeFile } from 'node:fs/promises';
import { readCatalog } from './lib/catalog-io.mjs';

export const HEALTH_PATH = new URL('../data/health.json', import.meta.url);

/** Checks one app's live URL; any 2xx or 3xx counts as online. */
export async function checkApp(app, fetcher = globalThis.fetch, timeoutMs = 15000) {
  try {
    const response = await fetcher(app.url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
    return { ok: response.status < 400, status: response.status };
  } catch (error) {
    return { ok: false, status: 0, error: error.name };
  }
}

/** Checks every app and writes data/health.json. Exits 0 even when an app is down: the badge shows it. */
export async function main(
  _argv,
  {
    fetcher = globalThis.fetch,
    read = readCatalog,
    path = HEALTH_PATH,
    write = (data) => writeFile(path, `${JSON.stringify(data, null, 2)}\n`),
    log = console.log,
    now = new Date(),
  } = {},
) {
  const { apps } = await read();
  const checked = now.toISOString().slice(0, 10);
  const results = await Promise.all(apps.map(async (app) => [app.slug, { ...(await checkApp(app, fetcher)), checked }]));
  const report = { checked, apps: Object.fromEntries(results) };
  await write(report);
  const down = results.filter(([, r]) => !r.ok).map(([slug]) => slug);
  log(down.length ? `Unreachable: ${down.join(', ')}` : `All ${apps.length} apps are online.`);
  return 0;
}

runIfMain(import.meta.url, main);
