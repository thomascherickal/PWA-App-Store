import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

/** Resolves a URL path inside root, or null when it tries to escape. */
export function safePath(root, urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^([/\\])+/, '');
  const full = resolve(root, clean === '' || /[/\\]$/.test(clean) ? join(clean, 'index.html') : clean);
  return full.startsWith(resolve(root)) ? full : null;
}

/** A tiny static server for local use and the E2E tests. */
export function createStaticServer(root = process.cwd()) {
  return createServer(async (req, res) => {
    const path = safePath(root, req.url ?? '/');
    if (!path) return res.writeHead(403).end('Forbidden');
    try {
      const body = await readFile(path);
      res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
}

/** Starts the server; resolves with it once it is listening. */
export const main = (_argv, { port = Number(process.env.PORT ?? 4173), log = console.log } = {}) =>
  new Promise((done) => {
    const server = createStaticServer().listen(port, () => {
      log(`PWA App Store on http://localhost:${server.address().port}/`);
      done(server);
    });
  });

/* c8 ignore next */
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
