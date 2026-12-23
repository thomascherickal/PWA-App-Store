// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { showSplash, TIMING } from '../../src/splash.js';
import { THEMES } from '../../src/themes.js';

const root = () => document.documentElement;
const node = () => document.querySelector('.splash');
const look = () => document.querySelector('.splash__look').textContent;
const onDot = () => document.querySelector('.splash__dot.is-on').dataset.look;
const settleAt = THEMES.length * TIMING.step;

beforeEach(() => {
  vi.useFakeTimers();
  document.body.replaceChildren();
  delete window.matchMedia;
});
afterEach(() => vi.useRealTimers());

describe('showSplash', () => {
  it('cycles every look in picker order, settles on Dark and removes itself', async () => {
    const splash = showSplash(window, () => 'dark');
    expect(node().getAttribute('aria-hidden')).toBe('true');
    expect(root().classList.contains('is-splashing')).toBe(true);
    for (const theme of THEMES) {
      expect(root().dataset.theme).toBe(theme.id);
      expect(look()).toBe(theme.label);
      expect(onDot()).toBe(theme.id);
      vi.advanceTimersByTime(TIMING.step);
    }
    expect(root().dataset.theme).toBe('dark');
    expect(look()).toBe('Dark');
    vi.advanceTimersByTime(TIMING.hold);
    expect(node().classList.contains('is-leaving')).toBe(true);
    vi.advanceTimersByTime(TIMING.fade);
    await splash.done;
    expect(node()).toBeNull();
    expect(root().classList.contains('is-splashing')).toBe(false);
    expect(root().dataset.theme).toBe('dark');
  });
  it('ends on a returning visitor’s own look and stays within about 3 seconds', () => {
    showSplash(window, () => 'artistic');
    vi.advanceTimersByTime(settleAt);
    expect(root().dataset.theme).toBe('artistic');
    vi.advanceTimersByTime(TIMING.hold + TIMING.fade);
    expect(node()).toBeNull();
    expect(settleAt + TIMING.hold + TIMING.fade).toBeLessThanOrEqual(3100);
  });
  it('skips on a click, straight to the fade', () => {
    showSplash(window, () => 'techno');
    vi.advanceTimersByTime(TIMING.step);
    node().click();
    expect(root().dataset.theme).toBe('techno');
    vi.advanceTimersByTime(0);
    expect(node().classList.contains('is-leaving')).toBe(true);
    node().click();
    vi.advanceTimersByTime(TIMING.fade);
    expect(node()).toBeNull();
  });
  it('skips on a key press and then stops listening', () => {
    const settle = vi.fn(() => 'light');
    showSplash(window, settle);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    expect(settle).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(TIMING.fade);
    expect(node()).toBeNull();
    expect(settle).toHaveBeenCalledTimes(2);
  });
  it('reapplies the look on show and updates its tagline', () => {
    const splash = showSplash(window, () => 'dark');
    vi.advanceTimersByTime(TIMING.step * 2);
    root().dataset.theme = 'dark';
    splash.reapply();
    expect(root().dataset.theme).toBe('playful');
    splash.setTagline('9 apps by Thomas Cherickal');
    expect(document.querySelector('.splash__tagline').textContent).toBe('9 apps by Thomas Cherickal');
  });
  it('honours custom timings', () => {
    showSplash(window, () => 'dark', { step: 10, hold: 0, fade: 0 });
    vi.advanceTimersByTime(THEMES.length * 10 + 10);
    expect(node()).toBeNull();
  });
  it('shows nothing and saves nothing when reduced motion is asked for', async () => {
    window.matchMedia = vi.fn(() => ({ matches: true }));
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const splash = showSplash(window, () => 'dark');
    expect(window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
    expect(node()).toBeNull();
    await expect(splash.done).resolves.toBeUndefined();
    for (const fn of [splash.skip, splash.reapply, splash.setTagline]) expect(fn()).toBeUndefined();
    expect(setItem).not.toHaveBeenCalled();
  });
  it('runs when matchMedia says motion is fine', () => {
    window.matchMedia = () => ({ matches: false });
    showSplash(window, () => 'dark');
    expect(node()).not.toBeNull();
  });
});
