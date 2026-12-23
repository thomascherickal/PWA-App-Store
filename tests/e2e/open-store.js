import { expect } from '@playwright/test';

/** Opens the store with other github.io sites blocked, and waits for the cards. */
export async function openStore(page, path = '/') {
  await page.route(/github\.io\/(?!PWA-App-Store)/, (route) => route.abort());
  await page.goto(path);
  await expect(page.locator('.app-card').first()).toBeVisible();
}
