import { test, expect } from '@playwright/test';
import { openStore } from './open-store.js';

test.beforeEach(({ page }) => openStore(page));

test('keyboard shortcuts work', async ({ page }) => {
  await page.keyboard.press('/');
  await expect(page.locator('#search')).toBeFocused();
  await page.keyboard.type('zzzz');
  await expect(page.getByText('No apps match')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('body').click();
  await page.keyboard.press('?');
  await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
});
