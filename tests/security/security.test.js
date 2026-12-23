import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { walk } from '../../scripts/lib/files.mjs';

const root = process.cwd();
const read = (f) => readFileSync(join(root, f), 'utf8');
const sources = async () => (await walk(root)).filter((f) => /^(src\/.*\.js|sw\.js)$/.test(f));

describe('security', () => {
  it('sets a strict Content Security Policy with no inline script or style', () => {
    const html = read('index.html');
    const csp = /Content-Security-Policy"\s+content="([^"]+)"/.exec(html)[1];
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
    expect(html).not.toMatch(/\sstyle="/);
    expect(html).not.toMatch(/\son[a-z]+="/);
  });
  it('never parses markup or evaluates strings in app code', async () => {
    for (const file of await sources()) {
      const code = read(file);
      expect(code, file).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function\(/);
    }
  });
  it('opens new tabs only through the noopener helper', async () => {
    for (const file of await sources()) if (file !== 'src/dom.js') expect(read(file), file).not.toContain("'_blank'");
    expect(read('src/dom.js')).toContain("rel: 'noopener noreferrer'");
  });
  it('lists only https apps and icons', () => {
    for (const app of JSON.parse(read('data/apps.json')).apps) {
      expect(app.url.startsWith('https://')).toBe(true);
      if (app.icon) expect(app.icon.startsWith('https://')).toBe(true);
    }
  });
  it('uses no AI subscription logins anywhere (API keys only, per the project rule)', async () => {
    for (const file of await sources()) expect(read(file), file).not.toMatch(/oauth|subscription|claude\.ai\/login|chatgpt\.com\/auth/i);
  });
});
