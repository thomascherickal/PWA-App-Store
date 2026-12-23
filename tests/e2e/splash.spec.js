import { test, expect } from '@playwright/test';
import { skipSplash } from './open-store.js';

const LOOKS = ['light', 'dark', 'playful', 'professional', 'artistic', 'techno'];

/** Records every look the page shows, from the very first paint. */
const recordLooks = (page) =>
  page.addInitScript(() => {
    window.__looks = [];
    new MutationObserver(() => {
      const look = document.documentElement.dataset.theme;
      if (window.__looks.at(-1) !== look) window.__looks.push(look);
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-theme'] });
  });

test.beforeEach(({ page }) => page.route(/github\.io\/(?!PWA-App-Store)/, (route) => route.abort()));

test('a new visitor sees every look, then the store settles on Dark', async ({ page }) => {
  await recordLooks(page);
  await page.goto('/');
  const splash = page.locator('.splash');
  await expect(splash).toBeVisible();
  await expect(splash.locator('.splash__name')).toHaveText('PWA App Store');
  await expect(splash.locator('.splash__tagline')).toContainText('apps by Thomas Cherickal');
  await expect(splash).toHaveCount(0, { timeout: 6000 });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const seen = await page.evaluate(() => window.__looks);
  expect(seen.slice(0, LOOKS.length)).toEqual(LOOKS);
  expect(seen.at(-1)).toBe('dark');
  expect(await page.evaluate(() => localStorage.getItem('pwa-store:theme'))).toBeNull();
  await expect(page.locator('#theme')).toHaveValue('dark');
});

test('a returning visitor ends on their saved look', async ({ page }) => {
  await page.goto('/');
  await skipSplash(page);
  await page.selectOption('#theme', 'playful');
  await page.reload();
  await expect(page.locator('.splash')).toBeVisible();
  await expect(page.locator('.splash')).toHaveCount(0, { timeout: 6000 });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'playful');
  expect(await page.evaluate(() => localStorage.getItem('pwa-store:theme'))).toBe('"playful"');
});

test('a key press skips the splash', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Escape');
  await expect(page.locator('.splash')).toHaveCount(0, { timeout: 1500 });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('no splash is shown', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.app-card').first()).toBeVisible();
    await expect(page.locator('.splash')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
