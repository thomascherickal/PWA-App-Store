import { manifestHref, registersWorker, entryFor } from './manifest.mjs';

/** The live URL for a repo: its homepage when that is set, else its GitHub Pages path. */
export const liveUrl = (owner, repo) =>
  repo.homepage && /^https:\/\//.test(repo.homepage) ? repo.homepage.replace(/\/?$/, '/') : `https://${owner}.github.io/${repo.name}/`;

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** Reads a repo's index.html, manifest and scripts, and says whether it is a PWA. */
export async function inspectRepo(gh, owner, repo) {
  const html = (await gh.getFile(owner, repo.name, 'index.html')) ?? '';
  const href = manifestHref(html);
  let manifest = null;
  if (href && !/^https?:/.test(href)) {
    const path = href.replace(/^\.?\//, '');
    manifest = parse((await gh.getFile(owner, repo.name, path)) ?? (await gh.getFile(owner, repo.name, `public/${path}`)) ?? '');
  }
  const workerText = html + ((await gh.getFile(owner, repo.name, 'sw.js')) ? 'serviceWorker.register(' : '');
  const pwa = Boolean(manifest) && registersWorker(workerText);
  return { html, manifest: pwa ? manifest : null, isApp: Boolean(html), pwa };
}

/** Builds the catalog entry for one repo. */
export async function entryForRepo(gh, owner, repo, today) {
  const info = await inspectRepo(gh, owner, repo);
  if (!info.isApp) return null;
  return entryFor({ repo: repo.name, url: liveUrl(owner, repo), manifest: info.manifest, html: info.html, today, description: repo.description ?? '' });
}
