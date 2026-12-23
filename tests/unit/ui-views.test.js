// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { appCard, favoriteButton } from '../../src/ui/card.js';
import { appDetail } from '../../src/ui/detail.js';
import { appGrid, recentRow, resultCount } from '../../src/ui/grid.js';
import { app, apps } from '../helpers/fixtures.js';
import { uiCtx, click, flush } from '../helpers/ui.js';

describe('cards', () => {
  it('renders name, badges and actions, and records opens', () => {
    const ctx = uiCtx({ health: { 'demo-app': { ok: true, checked: 'x' } } });
    const card = appCard(app(), ctx);
    expect(card.querySelector('h3').textContent).toBe('Demo App');
    expect(card.textContent).toContain('Installable PWA');
    expect(card.textContent).toContain('Online');
    expect([...card.querySelectorAll('.btn')].map((b) => b.textContent)).toEqual(['Open', 'Install']);
    card.querySelector('.btn--primary').addEventListener('click', (e) => e.preventDefault());
    click(card.querySelector('.btn--primary'));
    expect(ctx.state.recent()).toEqual(['demo-app']);
    expect(appCard(app({ pwa: false }), ctx).textContent).toContain('Details');
  });
  it('toggles favourites', () => {
    const ctx = uiCtx();
    const button = favoriteButton(app(), false, ctx.state.toggleFavorite);
    click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toBe('★');
    click(button);
    expect(button.textContent).toBe('☆');
    expect(favoriteButton(app(), true, () => true).textContent).toBe('★');
  });
});

describe('detail panel', () => {
  it('shows install steps, tags, links and closes', () => {
    const ctx = uiCtx();
    const panel = appDetail(app(), ctx);
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.textContent).toContain('Install on Chrome');
    expect(panel.querySelectorAll('.steps li').length).toBe(3);
    expect(panel.textContent).toContain('#offline');
    expect(panel.querySelector('a[href^="https://github.com/thomascherickal/Demo-App"]')).not.toBeNull();
    const open = panel.querySelector('.btn--primary');
    open.addEventListener('click', (e) => e.preventDefault());
    click(open);
    expect(ctx.state.recent()).toEqual(['demo-app']);
    click(panel.querySelector('.detail__close'));
    expect(ctx.onClose).toHaveBeenCalled();
  });
  it('advises web apps and handles missing tags', () => {
    const panel = appDetail(app({ pwa: false, tags: undefined }), uiCtx());
    expect(panel.textContent).toContain('How to keep it handy');
    expect(panel.querySelector('.btn--primary').textContent).toBe('Open app');
  });
  it('shares with the share sheet, the clipboard, or says it could not', async () => {
    const shareOf = async (nav) => {
      const button = [...appDetail(app(), uiCtx({ nav })).querySelectorAll('button')].find((b) => b.textContent === 'Share');
      click(button);
      await flush();
      return button.textContent;
    };
    expect(await shareOf({ share: async () => {} })).toBe('Shared');
    expect(await shareOf({ clipboard: { writeText: async () => {} } })).toBe('Link copied');
    expect(
      await shareOf({
        share: async () => {
          throw new Error('cancel');
        },
      }),
    ).toBe('Could not share');
  });
});

describe('grid', () => {
  it('lists apps or shows an empty state', () => {
    expect(appGrid(apps(), uiCtx()).querySelectorAll('[role="listitem"]').length).toBe(3);
    expect(appGrid([], uiCtx()).textContent).toContain('No apps match');
  });
  it('shows recently opened apps that still exist', () => {
    const ctx = uiCtx();
    expect(recentRow(apps(), ctx)).toBeNull();
    ctx.state.markOpened('gone');
    ctx.state.markOpened('budget');
    const row = recentRow(apps(), ctx);
    expect(row.querySelectorAll('a').length).toBe(1);
    row.querySelector('a').addEventListener('click', (e) => e.preventDefault());
    click(row.querySelector('a'));
    expect(ctx.state.recent()[0]).toBe('budget');
  });
  it('announces the count', () => expect(resultCount(2, 8).textContent).toBe('Showing 2 of 8 apps'));
});
