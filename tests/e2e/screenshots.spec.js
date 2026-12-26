import { test, expect } from '@playwright/test';
import { openStore } from './open-store.js';

const LOOKS = ['light', 'dark', 'playful', 'professional', 'artistic', 'techno'];

test("Uriel's details show both screenshots, loaded, in a strip that scrolls sideways", async ({ page }) => {
  await openStore(page, '/#/app/uriel');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Screenshots' })).toBeVisible();
  const imgs = dialog.locator('.shots img');
  await expect(imgs).toHaveCount(2);
  for (let i = 0; i < 2; i += 1) {
    const img = imgs.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute('loading', 'lazy');
    await expect(img).not.toHaveAttribute('alt', '');
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(dialog.locator('.shots a').first()).toHaveAttribute('target', '_blank');
  const strip = dialog.locator('.shots__strip');
  await strip.focus();
  await expect(strip).toBeFocused();
  for (const look of LOOKS) {
    await dialog.locator(`[data-look=${look}]`).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', look);
    const box = await strip.boundingBox();
    const panel = await dialog.boundingBox();
    expect(box.x + box.width, look).toBeLessThanOrEqual(panel.x + panel.width + 1);
  }
});

test('apps without screenshots show no Screenshots section', async ({ page }) => {
  await openStore(page, '/#/app/budget-tracker');
  await expect(page.getByRole('dialog')).toContainText('Sovereign Budget');
  await expect(page.locator('.shots')).toHaveCount(0);
});
