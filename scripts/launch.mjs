import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const URL_PATTERN = /https?:\/\/[^\s]+/;

/** Returns the platform command and args to open a URL in the default browser. */
export function openCommand(url, platform = process.platform) {
  if (platform === 'darwin') return ['open', [url]];
  if (platform === 'win32') return ['cmd', ['/c', 'start', '', url]];
  return ['xdg-open', [url]];
}

/** Opens a URL in the system's default browser without blocking the caller. */
export function openUrl(url, { platform = process.platform, run = spawn } = {}) {
  const [cmd, args] = openCommand(url, platform);
  const child = run(cmd, args, { stdio: 'ignore', detached: true });
  child.unref?.();
  return child;
}

/** Runs `npm run serve` and opens the printed URL as soon as the server is listening. */
export function main(_argv, { run = spawn, open = openUrl, out = process.stdout, err = process.stderr, platform = process.platform } = {}) {
  const npm = platform === 'win32' ? 'npm.cmd' : 'npm';
  const server = run(npm, ['run', 'serve'], { stdio: ['ignore', 'pipe', 'pipe'] });
  let opened = false;
  server.stdout.on('data', (chunk) => {
    out.write(chunk);
    if (opened) return;
    const match = String(chunk).match(URL_PATTERN);
    if (match) {
      opened = true;
      open(match[0]);
    }
  });
  server.stderr.on('data', (chunk) => err.write(chunk));
  return server;
}

/* c8 ignore next */
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
