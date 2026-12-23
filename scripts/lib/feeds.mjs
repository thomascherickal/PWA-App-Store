/** Builds the JSON Feed, RSS, sitemap and llms.txt from the catalog. */
export const SITE = 'https://thomascherickal.github.io/PWA-App-Store/';
const TITLE = 'PWA App Store · Thomas Cherickal';

const xml = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const newestFirst = (apps) => [...apps].sort((a, b) => b.added.localeCompare(a.added) || a.name.localeCompare(b.name));

export function jsonFeed(apps) {
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: TITLE,
    home_page_url: SITE,
    feed_url: `${SITE}feed.json`,
    items: newestFirst(apps).map((a) => ({
      id: a.slug,
      url: a.url,
      title: a.name,
      summary: a.tagline,
      content_text: a.description,
      date_published: `${a.added}T00:00:00Z`,
      tags: [a.category, ...(a.tags ?? [])],
    })),
  };
}

export function rss(apps) {
  const items = newestFirst(apps)
    .map(
      (a) =>
        `    <item><title>${xml(a.name)}</title><link>${xml(a.url)}</link><guid isPermaLink="false">${xml(a.slug)}</guid><description>${xml(a.tagline)}</description><pubDate>${new Date(`${a.added}T00:00:00Z`).toUTCString()}</pubDate></item>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>${xml(TITLE)}</title>\n    <link>${SITE}</link>\n    <description>New apps in the store.</description>\n${items}\n  </channel>\n</rss>\n`;
}

export function sitemap(apps) {
  const urls = [SITE, ...apps.map((a) => `${SITE}#/app/${a.slug}`)].map((u) => `  <url><loc>${xml(u)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function llmsTxt(apps) {
  const lines = apps.map((a) => `- [${a.name}](${a.url}): ${a.tagline} (${a.pwa ? 'installable PWA' : 'web app'}, ${a.category})`);
  return `# ${TITLE}\n\n> Every progressive web app by Thomas Cherickal in one place. Each app lives in its own GitHub repository.\n\n## Apps\n\n${lines.join('\n')}\n`;
}
