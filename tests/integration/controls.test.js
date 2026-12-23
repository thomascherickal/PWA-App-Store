// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { toolbar, categoryChips } from '../../src/ui/toolbar.js';
import { themeControls } from '../../src/ui/theme-picker.js';
import { shortcutsHelp } from '../../src/ui/help.js';
import { type, choose, tick } from '../helpers/page.js';
import { click } from '../helpers/ui.js';

const view = { query: 'a', category: 'All', sort: 'name', pwaOnly: false, favOnly: true };

describe('toolbar', () => {
  it('reports search, sort and switch changes', () => {
    const onChange = vi.fn();
    const bar = toolbar(view, onChange);
    expect(bar.querySelector('#search').value).toBe('a');
    expect(bar.querySelector('#sort').value).toBe('name');
    expect(bar.querySelector('#fav-only').checked).toBe(true);
    type(bar.querySelector('#search'), 'budget');
    choose(bar.querySelector('#sort'), 'added');
    tick(bar.querySelector('#pwa-only'), true);
    expect(onChange.mock.calls.map((c) => c[0])).toEqual([
      { ...view, query: 'budget' },
      { ...view, sort: 'added' },
      { ...view, pwaOnly: true },
    ]);
  });
  it('renders category chips with counts and reports picks', () => {
    const onPick = vi.fn();
    const chips = categoryChips([{ name: 'Career', count: 4 }], 'Career', 8, onPick);
    const [all, career] = chips.querySelectorAll('button');
    expect(all.textContent).toBe('All 8');
    expect(career.getAttribute('aria-pressed')).toBe('true');
    click(all);
    expect(onPick).toHaveBeenCalledWith('All');
  });
});

describe('theme controls', () => {
  it('picks and cycles looks', () => {
    const onSet = vi.fn();
    const controls = themeControls('techno', onSet);
    const select = controls.querySelector('select');
    expect(select.options).toHaveLength(6);
    expect(select.value).toBe('techno');
    click(controls.querySelector('button'));
    expect(onSet).toHaveBeenLastCalledWith('light');
    choose(select, 'artistic');
    expect(onSet).toHaveBeenLastCalledWith('artistic');
  });
});

describe('shortcuts help', () => {
  it('lists shortcuts and closes', () => {
    const onClose = vi.fn();
    const [backdrop, panel] = shortcutsHelp(onClose);
    expect(panel.querySelectorAll('kbd')).toHaveLength(5);
    click(backdrop);
    click(panel.querySelector('button'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
