/** The six looks, ported from Uriel. `scheme` says whether a look is light or dark underneath. */
export const THEMES = Object.freeze([
  { id: 'light', label: 'Light', scheme: 'light', blurb: 'Soft grey, easy in daylight' },
  { id: 'dark', label: 'Dark', scheme: 'dark', blurb: 'Midnight navy with brass' },
  { id: 'playful', label: 'Playful', scheme: 'light', blurb: 'Candy pink, sunny and rounded' },
  { id: 'professional', label: 'Professional', scheme: 'light', blurb: 'Crisp white and corporate blue' },
  { id: 'artistic', label: 'Artistic', scheme: 'dark', blurb: 'Plum studio with warm paper tones' },
  { id: 'techno', label: 'Techno', scheme: 'dark', blurb: 'Black glass with neon green' },
]);

export const isTheme = (id) => THEMES.some((t) => t.id === id);

/** The next look in picker order, wrapping round. */
export function nextTheme(id) {
  const i = THEMES.findIndex((t) => t.id === id);
  return THEMES[(i + 1) % THEMES.length].id;
}

/** The look a visitor picked, else Dark, the store's default. */
export const DEFAULT_THEME = 'dark';
export const initialTheme = (saved) => (isTheme(saved) ? saved : DEFAULT_THEME);

/** Applies a look to the page and keeps the browser's theme-color in step. */
export function applyTheme(id, doc = globalThis.document) {
  const theme = THEMES.find((t) => t.id === id) ?? THEMES[0];
  doc.documentElement.dataset.theme = theme.id;
  const meta = doc.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = doc.defaultView.getComputedStyle(doc.documentElement).getPropertyValue('--bg-canvas').trim() || '#f5f6f8';
  return theme;
}
