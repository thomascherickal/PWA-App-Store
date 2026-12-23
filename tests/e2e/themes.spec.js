import { test, expect } from '@playwright/test';
import { openStore, skipSplash } from './open-store.js';

const LOOKS = ['light', 'dark', 'playful', 'professional', 'artistic', 'techno'];

test('all six looks apply, persist and cycle', async ({ page }) => {
  await openStore(page);
  for (const look of LOOKS) {
    await page.selectOption('#theme', look);
    await expect(page.locator('html')).toHaveAttribute('data-theme', look);
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).not.toBe('rgba(0, 0, 0, 0)');
  }
  await page.reload();
  await skipSplash(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'techno');
  await page.click('#theme-cycle');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the layout has no horizontal scroll', async ({ page }) => {
  await openStore(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
