// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { h, mount, external } from '../../src/dom.js';
import { appIcon, initials } from '../../src/ui/icon.js';
import { pwaBadge, healthBadge, freshness } from '../../src/ui/badges.js';
import { app } from '../helpers/fixtures.js';

describe('dom helpers', () => {
  it('builds elements with text, attributes, data and events, never parsing markup', () => {
    let clicked = 0;
    const el = h(
      'div',
      { class: 'b', disabled: true, hidden: false, title: null, dataset: { slug: 'x' }, onclick: () => (clicked += 1), text: '<b>hi</b>' },
      null,
      ['a', false],
    );
    expect(el.textContent).toBe('<b>hi</b>a');
    expect(el.getAttribute('disabled')).toBe('');
    expect(el.hasAttribute('hidden')).toBe(false);
    expect(el.dataset.slug).toBe('x');
    el.click();
    expect(clicked).toBe(1);
    expect(h('i').tagName).toBe('I');
  });
  it('mounts children and builds safe external links', () => {
    const box = h('div', {}, 'old');
    mount(box, [h('span'), h('b')]);
    expect(box.innerHTML).toBe('<span></span><b></b>');
    const a = external('https://x.io/', 'Go', { class: 'btn' });
    expect(a.rel).toBe('noopener noreferrer');
    expect(a.target).toBe('_blank');
  });
});

describe('icons', () => {
  it('makes initials', () => {
    expect(initials('Sovereign Budget Tracker')).toBe('SB');
    expect(initials('uriel')).toBe('U');
  });
  it('uses the icon and swaps to initials when it fails', () => {
    const holder = h('div', {}, appIcon(app()));
    const img = holder.querySelector('img');
    expect(img.getAttribute('src')).toContain('icon.png');
    expect(img.getAttribute('loading')).toBe('lazy');
    const eager = appIcon(app(), 56, true);
    expect(eager.getAttribute('loading')).toBe('eager');
    expect(eager.getAttribute('fetchpriority')).toBe('high');
    img.dispatchEvent(new Event('error'));
    expect(holder.textContent).toBe('DA');
    expect(appIcon(app({ icon: undefined })).textContent).toBe('DA');
  });
});

describe('badges', () => {
  it('labels PWAs and web apps', () => {
    expect(pwaBadge(app()).textContent).toBe('Installable PWA');
    expect(pwaBadge(app({ pwa: false })).textContent).toBe('Web app');
  });
  it('shows health only when there is a report', () => {
    expect(healthBadge(undefined)).toBeNull();
    expect(healthBadge({ ok: true, checked: '2026-12-23' }).textContent).toBe('Online');
    expect(healthBadge({ ok: false, checked: '2026-12-23' }).className).toContain('down');
  });
  it('marks new and updated apps, but not launch apps or future dates', () => {
    const today = new Date('2026-12-28T00:00:00Z');
    expect(freshness(app({ added: '2026-12-25', updated: '2026-12-25' }), today).textContent).toBe('New');
    expect(freshness(app({ added: '2026-12-23', updated: '2026-12-20' }), today).textContent).toBe('Updated');
    expect(freshness(app({ added: '2026-12-24', updated: '2026-10-01' }), new Date('2027-03-01T00:00:00Z'))).toBeNull();
    expect(freshness(app({ added: '2027-01-05', updated: '2027-01-05' }), today)).toBeNull();
    expect(freshness(app({ added: '2020-01-01', updated: '2020-01-01' }))).toBeNull();
  });
});
