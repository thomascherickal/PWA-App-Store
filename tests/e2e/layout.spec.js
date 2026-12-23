import { test, expect } from '@playwright/test';
import { openStore } from './open-store.js';

const LOOKS = ['light', 'dark', 'playful', 'professional', 'artistic', 'techno'];

/** Size, column and footer facts for every app card. */
const measure = (page) =>
  page.$$eval('.app-card', (cards) =>
    cards.map((card) => {
      const box = card.getBoundingClientRect();
      const foot = card.querySelector('.app-card__actions').getBoundingClientRect();
      return { left: Math.round(box.left), square: Math.abs(box.width - box.height) < 1, footerInside: foot.bottom <= box.bottom };
    }),
  );

test('cards are square, two per row from 900 px, with the footer inside, in every look', async ({ page }) => {
  await openStore(page);
  const columns = page.viewportSize().width >= 900 ? 2 : 1;
  for (const look of LOOKS) {
    await page.selectOption('#theme', look);
    const cards = await measure(page);
    expect(new Set(cards.map((c) => c.left)).size, look).toBe(columns);
    expect(
      cards.every((c) => c.square && c.footerInside),
      look,
    ).toBe(true);
  }
});
