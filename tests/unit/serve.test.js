import { describe, it, expect, vi } from 'vitest';
import { safePath, createStaticServer, main } from '../../scripts/serve.mjs';
import { join, resolve } from 'node:path';

describe('safePath', () => {
  const root = resolve('/site');
  it('maps paths inside the root, with index.html for folders', () => {
    expect(safePath(root, '/')).toBe(join(root, 'index.html'));
    expect(safePath(root, '/src/app.js?v=1')).toBe(join(root, 'src/app.js'));
    expect(safePath(root, '/docs/')).toBe(join(root, 'docs/index.html'));
  });
  it('refuses to escape the root', () => {
    expect(safePath(root, '/../etc/passwd')).toBe(join(root, 'etc/passwd'));
    expect(safePath(root, '/%2e%2e/%2e%2e/etc/passwd')).toBe(join(root, 'etc/passwd'));
    expect(safePath(root, '..%2f..%2fetc')).toBeNull();
  });
});

describe('static server', () => {
  it('serves files with types, 404s and 403s', async () => {
    const server = createStaticServer(process.cwd()).listen(0);
    await new Promise((r) => server.once('listening', r));
    const base = `http://localhost:${server.address().port}`;
    const home = await fetch(`${base}/`);
    expect(home.headers.get('content-type')).toBe('text/html');
    expect((await fetch(`${base}/manifest.webmanifest`)).headers.get('content-type')).toBe('application/manifest+json');
    expect((await fetch(`${base}/icons/icon-192.png`)).headers.get('content-type')).toBe('image/png');
    expect((await fetch(`${base}/screenshots/uriel/desktop.webp`)).headers.get('content-type')).toBe('image/webp');
    expect((await fetch(`${base}/LICENSE`)).headers.get('content-type')).toBe('application/octet-stream');
    expect((await fetch(`${base}/nope.js`)).status).toBe(404);
    expect((await fetch(`${base}/..%2f..%2fetc%2fpasswd`)).status).toBe(404);
    const res = { writeHead: vi.fn(() => res), end: vi.fn() };
    server.emit('request', { url: '..%2f..%2fetc' }, res);
    expect(res.writeHead).toHaveBeenCalledWith(403);
    server.emit('request', {}, { writeHead: () => ({ end: vi.fn() }) });
    server.close();
  });
  it('main listens on the given port and logs the address', async () => {
    const log = vi.fn();
    const server = await main([], { port: 0, log });
    expect(log.mock.calls[0][0]).toMatch(/^PWA App Store on http:\/\/localhost:\d+\/$/);
    server.close();
  });
  it('main defaults to port 4173, or PORT, and console.log', async () => {
    delete process.env.PORT;
    const quiet = await main([], { log: () => {} });
    expect(quiet.address().port).toBe(4173);
    quiet.close();
    process.env.PORT = '0';
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const server = await main();
    expect(spy).toHaveBeenCalled();
    server.close();
    delete process.env.PORT;
  });
});
