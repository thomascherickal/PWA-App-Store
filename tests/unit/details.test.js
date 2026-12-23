// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadDetail, clearDetailCache } from '../../src/data/details.js';
import { appDetail } from '../../src/ui/detail.js';
import { appCard } from '../../src/ui/card.js';
import { app } from '../helpers/fixtures.js';
import { uiCtx, flush, click } from '../helpers/ui.js';

const ok = (text) => vi.fn(async () => ({ ok: true, text: async () => text }));
beforeEach(clearDetailCache);

describe('loadDetail', () => {
  it('fetches the relative file once and caches it', async () => {
    const fetcher = ok('# Hi');
    expect(await loadDetail('demo-app', fetcher)).toBe('# Hi');
    expect(await loadDetail('demo-app', fetcher)).toBe('# Hi');
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith('data/details/demo-app.md');
  });
  it('returns null on a bad status or a network error', async () => {
    expect(await loadDetail('a', async () => ({ ok: false }))).toBeNull();
    expect(
      await loadDetail('b', async () => {
        throw new Error('offline');
      }),
    ).toBeNull();
  });
  it('defaults to the global fetch', async () => {
    vi.stubGlobal('fetch', ok('x'));
    expect(await loadDetail('g')).toBe('x');
    vi.unstubAllGlobals();
  });
});

describe('detail panel description', () => {
  it('shows loading, then the rendered Markdown', async () => {
    const panel = appDetail(app(), uiCtx({ fetcher: ok('## Why\n- one') }));
    expect(panel.querySelector('.detail__long').textContent).toContain('Loading');
    await flush();
    expect(panel.querySelector('.detail__long h4').textContent).toBe('Why');
    expect(panel.querySelector('.detail__long').hasAttribute('aria-busy')).toBe(false);
  });
  it('falls back gracefully on failure or empty text', async () => {
    for (const fetcher of [async () => ({ ok: false }), ok('   ')]) {
      clearDetailCache();
      const panel = appDetail(app(), uiCtx({ fetcher }));
      await flush();
      expect(panel.querySelector('.detail__long').textContent).toContain('No detailed description yet');
    }
  });
  it('prefers the summary over the description', async () => {
    const panel = appDetail(app({ summary: 'Short blurb.' }), uiCtx({ fetcher: ok('x') }));
    expect(panel.textContent).toContain('Short blurb.');
  });
});

describe('card summary', () => {
  it('shows the summary, falling back to the description, with a Read more link', () => {
    const withSummary = appCard(app({ summary: 'Fifty words.' }), uiCtx());
    expect(withSummary.querySelector('.app-card__summary').textContent).toBe('Fifty words.');
    const plain = appCard(app(), uiCtx());
    expect(plain.querySelector('.app-card__summary').textContent).toBe('A demo application for tests.');
    expect(plain.querySelector('.app-card__more').getAttribute('href')).toBe('#/app/demo-app');
  });
});

describe('theme chip in the detail panel', () => {
  it('lets a visitor change the look without leaving the app', () => {
    const ctx = uiCtx({ theme: 'dark' });
    const panel = appDetail(app(), ctx);
    expect(panel.querySelector('[data-look=dark]').getAttribute('aria-pressed')).toBe('true');
    click(panel.querySelector('[data-look=techno]'));
    expect(ctx.setTheme).toHaveBeenCalledWith('techno');
  });
});
