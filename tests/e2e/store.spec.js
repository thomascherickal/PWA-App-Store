import { test, expect } from '@playwright/test';
import { openStore, skipSplash } from './open-store.js';

test.beforeEach(({ page }) => openStore(page));

test('lists every app with search, filters and details', async ({ page }) => {
  const total = await page.locator('.app-card').count();
  expect(total).toBeGreaterThan(0);
  await expect(page.locator('.app-card')).toHaveCount(total);
  await page.fill('#search', 'budget');
  await expect(page.locator('.app-card')).toHaveCount(1);
  await page.fill('#search', '');
  await page.check('#pwa-only');
  await expect(page.locator('.badge--web')).toHaveCount(0);
  await page.uncheck('#pwa-only');
  await page.locator('.app-card a[href="#/app/uriel"]').first().click();
  await expect(page.getByRole('dialog')).toContainText('Uriel');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('deep links open the details panel', async ({ page }) => {
  await page.goto('/#/app/budget-tracker');
  await skipSplash(page);
  await expect(page.getByRole('dialog')).toContainText('Sovereign Budget');
  await expect(page.locator('.steps li').first()).toBeVisible();
});

test('favourites survive a reload', async ({ page }) => {
  await page.locator('.app-card').first().locator('.fav').click();
  await page.reload();
  await skipSplash(page);
  await page.check('#fav-only');
  await expect(page.locator('.app-card')).toHaveCount(1);
});

test('the store registers its service worker', async ({ page }) => {
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toMatch(/\/$/);
});
