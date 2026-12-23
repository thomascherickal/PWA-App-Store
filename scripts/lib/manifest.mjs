import { CATEGORIES } from '../../src/data/schema.js';

/** The manifest path an index.html links to, or null. */
export function manifestHref(html = '') {
  const tag = /<link\b[^>]*\brel=["']?manifest["']?[^>]*>/i.exec(html)?.[0];
  return tag ? (/\bhref=["']([^"']+)["']/i.exec(tag)?.[1] ?? null) : null;
}

/** True when the page registers a service worker. */
export const registersWorker = (text = '') => /serviceWorker\s*\.\s*register\s*\(/.test(text);

/** Turns a repo name into a catalog slug. */
export const slugify = (text) =>
  text
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const CATEGORY_HINTS = [
  [/financ|budget|money/, 'Finance'],
  [/career|resume|job|linkedin|recruit/, 'Career'],
  [/\bai\b|llm|gpt|model/, 'AI Tools'],
  [/news|write|blog|content|social/, 'Content'],
  [/learn|educat|course|roadmap/, 'Learning'],
  [/product|task|habit|calendar|note/, 'Productivity'],
];

/** Guesses a category from the manifest categories, name and description. */
export function guessCategory(text) {
  const lower = text.toLowerCase();
  return CATEGORY_HINTS.find(([pattern]) => pattern.test(lower))?.[1] ?? 'Utilities';
}

/** Picks the best icon (prefers 192px PNG, then the largest) as an absolute URL. */
export function pickIcon(icons = [], baseUrl) {
  if (!icons.length) return undefined;
  const size = (icon) => Number(String(icon.sizes ?? '').split('x')[0]) || 0;
  const best = icons.find((i) => size(i) === 192) ?? [...icons].sort((a, b) => size(b) - size(a))[0];
  return new URL(best.src, baseUrl).toString();
}

/** Name and summary from the manifest, else the page's title and meta description, else the repo. */
export function describe({ repo, manifest, html = '', description = '' }) {
  const title = /<title>([^<]*)<\/title>/i.exec(html)?.[1]?.trim();
  const meta = /<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i.exec(html)?.[1];
  const name = manifest?.name ?? title ?? repo.replace(/[-_]+/g, ' ');
  const summary = manifest?.description ?? meta ?? (description || `${name} by Thomas Cherickal.`);
  return { name, summary };
}

/** Builds a catalog entry from a repo, its live URL, an optional manifest and the page HTML. */
export function entryFor({ repo, url, manifest = null, html = '', today, description = '' }) {
  const { name, summary } = describe({ repo, manifest, html, description });
  const declared = manifest?.categories ?? [];
  const category =
    CATEGORIES.find((c) => declared.some((m) => m.toLowerCase() === c.toLowerCase())) ?? guessCategory(`${declared.join(' ')} ${name} ${summary}`);
  const entry = {
    slug: slugify(repo),
    name,
    tagline: summary.split(/(?<=[.!?])\s/)[0].slice(0, 120),
    description: summary,
    repo,
    url,
    icon: pickIcon(manifest?.icons, url),
    category,
    tags: declared.map(slugify).filter(Boolean),
    pwa: Boolean(manifest),
    updated: today,
    added: today,
  };
  if (!entry.icon) delete entry.icon;
  return entry;
}
