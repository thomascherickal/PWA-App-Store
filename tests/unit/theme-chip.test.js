// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { themeChip } from '../../src/ui/theme-chip.js';
import { THEMES } from '../../src/themes.js';

describe('theme chip', () => {
  it('shows one labelled swatch per look and marks the current one', () => {
    const dots = [...themeChip('artistic', () => {}).querySelectorAll('button')];
    expect(dots.map((d) => d.dataset.look)).toEqual(THEMES.map((t) => t.id));
    expect(dots.filter((d) => d.getAttribute('aria-pressed') === 'true').map((d) => d.dataset.look)).toEqual(['artistic']);
    expect(dots[0].getAttribute('aria-label')).toBe('Light look');
  });
  it('reports a pick and moves the pressed state', () => {
    const onSet = vi.fn();
    const chip = themeChip('light', onSet);
    chip.querySelector('[data-look="techno"]').click();
    expect(onSet).toHaveBeenCalledWith('techno');
    expect(chip.querySelector('[aria-pressed="true"]').dataset.look).toBe('techno');
    expect(chip.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
  });
});
