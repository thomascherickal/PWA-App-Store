// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { THEMES, isTheme, nextTheme, initialTheme, applyTheme } from '../../src/themes.js';

describe('themes', () => {
  it('has the six looks in picker order', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['light', 'dark', 'playful', 'professional', 'artistic', 'techno']);
    expect(isTheme('techno')).toBe(true);
    expect(isTheme('neon')).toBe(false);
  });
  it('cycles and wraps round', () => {
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('techno')).toBe('light');
    expect(nextTheme('unknown')).toBe('light');
  });
  it('prefers the saved look, else Dark whatever the system scheme', () => {
    expect(initialTheme('artistic')).toBe('artistic');
    expect(initialTheme('light')).toBe('light');
    expect(initialTheme(null)).toBe('dark');
    expect(initialTheme('nope')).toBe('dark');
    expect(initialTheme(undefined)).toBe('dark');
  });
  it('applies a look and updates theme-color', () => {
    document.head.innerHTML = '<meta name="theme-color" content="#000">';
    document.documentElement.style.setProperty('--bg-canvas', ' #123456 ');
    expect(applyTheme('playful').id).toBe('playful');
    expect(document.documentElement.dataset.theme).toBe('playful');
    expect(document.querySelector('meta').content).toBe('#123456');
  });
  it('falls back to Light for an unknown look and a default colour', () => {
    document.documentElement.style.removeProperty('--bg-canvas');
    expect(applyTheme('bogus', document).id).toBe('light');
    expect(document.querySelector('meta').content).toBe('#f5f6f8');
    document.head.innerHTML = '';
    expect(applyTheme('dark').id).toBe('dark');
  });
});
