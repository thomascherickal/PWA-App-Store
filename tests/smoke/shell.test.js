import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SHELL } from '../../src/sw-core.js';

const root = process.cwd();
const read = (f) => readFileSync(join(root, f), 'utf8');

describe('smoke: the store shell', () => {
  it('has every slot the app mounts into', () => {
    const html = read('index.html');
    for (const id of ['toolbar', 'chips', 'recent', 'count', 'grid', 'detail', 'theme-slot', 'install-store']) expect(html).toContain(`id="${id}"`);
    expect(html).toContain('<script type="module" src="src/boot.js"></script>');
    expect(html).toContain('<link rel="preload" href="data/apps.json" as="fetch"');
    expect(html).toContain('<link rel="modulepreload" href="src/main.js"');
  });
  it('precaches only files that exist', () => {
    for (const file of SHELL.filter((f) => f !== './')) expect(existsSync(join(root, file)), file).toBe(true);
  });
  it('has an installable manifest whose icons exist', () => {
    const manifest = JSON.parse(read('manifest.webmanifest'));
    expect(manifest).toMatchObject({ start_url: './', scope: './', display: 'standalone' });
    expect(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable')).toBe(true);
    for (const icon of manifest.icons) expect(existsSync(join(root, icon.src)), icon.src).toBe(true);
  });
  it('ships a catalog with at least one app and a health file', () => {
    expect(JSON.parse(read('data/apps.json')).apps.length).toBeGreaterThan(0);
    expect(JSON.parse(read('data/health.json'))).toHaveProperty('apps');
  });
  it('ships the generated feeds', () => {
    for (const f of ['feed.json', 'rss.xml', 'sitemap.xml', 'llms.txt', 'robots.txt', '404.html']) expect(existsSync(join(root, f)), f).toBe(true);
  });
});
