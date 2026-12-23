import { expect } from '@playwright/test';

/** Taps the launch splash away (if it is still up) and waits until it has gone. */
export async function skipSplash(page) {
  const splash = page.locator('.splash');
  await splash.click({ timeout: 2000 }).catch(() => {});
  await expect(splash).toHaveCount(0);
}

/** Opens the store with other github.io sites blocked, skips the splash and waits for the cards. */
export async function openStore(page, path = '/') {
  await page.route(/github\.io\/(?!PWA-App-Store)/, (route) => route.abort());
  await page.goto(path);
  await skipSplash(page);
  await expect(page.locator('.app-card').first()).toBeVisible();
}
