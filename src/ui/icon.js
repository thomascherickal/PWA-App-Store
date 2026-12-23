import { h } from '../dom.js';

/** Two-letter fallback shown when an app has no icon or it fails to load. */
export const initials = (name) =>
  name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

/** The app's icon, swapping itself for initials if the image cannot load. */
export function appIcon(app, size = 56) {
  const fallback = () => h('span', { class: 'app-icon app-icon--fallback', 'aria-hidden': 'true', text: initials(app.name) });
  if (!app.icon) return fallback();
  const img = h('img', { class: 'app-icon', src: app.icon, alt: '', width: size, height: size, loading: 'lazy', decoding: 'async' });
  img.addEventListener('error', () => img.replaceWith(fallback()), { once: true });
  return img;
}
