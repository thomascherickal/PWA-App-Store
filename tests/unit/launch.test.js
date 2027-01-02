import { describe, it, expect, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import { openCommand, openUrl, main } from '../../scripts/launch.mjs';

const fakeChild = () => {
  const child = new EventEmitter();
  child.stdout = new EventEmitter();
  child.stderr = new EventEmitter();
  child.unref = vi.fn();
  return child;
};

describe('openCommand and openUrl', () => {
  it('picks the right browser launcher for macOS, Windows and Linux', () => {
    expect(openCommand('http://localhost:4173/', 'darwin')).toEqual(['open', ['http://localhost:4173/']]);
    expect(openCommand('http://localhost:4173/', 'win32')).toEqual(['cmd', ['/c', 'start', '', 'http://localhost:4173/']]);
    expect(openCommand('http://localhost:4173/', 'linux')).toEqual(['xdg-open', ['http://localhost:4173/']]);
    expect(openCommand('http://localhost:4173/')[1]).toContain('http://localhost:4173/');
  });
  it('spawns the browser detached and unrefs it', () => {
    const child = fakeChild();
    const run = vi.fn(() => child);
    expect(openUrl('http://localhost:4173/', { platform: 'linux', run })).toBe(child);
    expect(run).toHaveBeenCalledWith('xdg-open', ['http://localhost:4173/'], { stdio: 'ignore', detached: true });
    expect(child.unref).toHaveBeenCalled();
    expect(openUrl('http://localhost:4173/', { run: () => ({}) })).toEqual({});
  });
});

describe('launch main', () => {
  it('runs npm run serve, forwards output and opens the URL once', () => {
    const server = fakeChild();
    const run = vi.fn(() => server);
    const open = vi.fn();
    const out = { write: vi.fn() };
    const err = { write: vi.fn() };
    expect(main([], { run, open, out, err, platform: 'linux' })).toBe(server);
    expect(run).toHaveBeenCalledWith('npm', ['run', 'serve'], { stdio: ['ignore', 'pipe', 'pipe'] });
    server.stdout.emit('data', 'Starting...\n');
    expect(open).not.toHaveBeenCalled();
    server.stdout.emit('data', 'PWA App Store on http://localhost:4173/\n');
    server.stdout.emit('data', 'PWA App Store on http://localhost:4173/\n');
    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith('http://localhost:4173/');
    server.stderr.emit('data', 'warn');
    expect(out.write).toHaveBeenCalledTimes(3);
    expect(err.write).toHaveBeenCalledWith('warn');
  });
  it('uses npm.cmd on Windows and supports default options', () => {
    const server = fakeChild();
    const run = vi.fn(() => server);
    main([], { run, open: vi.fn(), platform: 'win32' });
    expect(run).toHaveBeenCalledWith('npm.cmd', ['run', 'serve'], { stdio: ['ignore', 'pipe', 'pipe'] });
    const real = main([], { run });
    expect(real).toBe(server);
  });
});
