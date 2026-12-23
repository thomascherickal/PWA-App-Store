import { vi } from 'vitest';
import { createState } from '../../src/state.js';
import { createStorage } from '../../src/storage.js';
import { memoryStorage } from './fixtures.js';

/** A rendering context like the one the app builds. */
export const uiCtx = (overrides = {}) => ({
  state: createState(createStorage(memoryStorage())),
  health: {},
  today: new Date('2026-12-28T00:00:00Z'),
  platform: 'chrome',
  owner: 'thomascherickal',
  nav: { share: vi.fn(async () => {}), clipboard: { writeText: vi.fn(async () => {}) } },
  onClose: vi.fn(),
  theme: 'light',
  setTheme: vi.fn(),
  ...overrides,
});

export const click = (el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
export const flush = () => new Promise((r) => setTimeout(r));
