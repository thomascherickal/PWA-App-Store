import { h, external } from '../dom.js';

/** Pixel size of each screenshot form, so the strip keeps its space while the images load. */
export const SHOT_SIZES = Object.freeze({ wide: [1280, 800], narrow: [390, 844] });

/** One lazy-loaded screenshot; tapping it opens the full-size image in a new tab. */
function shot({ src, alt, form }) {
  const [width, height] = SHOT_SIZES[form];
  const img = h('img', { src, alt, width, height, loading: 'lazy', decoding: 'async' });
  return h('li', { class: `shots__item shots__item--${form}` }, external(src, img, { class: 'shots__link', title: 'Open full size in a new tab' }));
}

/** A horizontally scrollable, keyboard-focusable strip of an app's screenshots, or nothing when it has none. */
export function screenshotStrip(shots) {
  if (!shots?.length) return null;
  return h(
    'section',
    { class: 'shots', 'aria-label': 'Screenshots' },
    h('h3', { text: 'Screenshots' }),
    h('ul', { class: 'shots__strip', tabindex: '0', 'aria-label': 'Screenshots, scroll sideways for more' }, shots.map(shot)),
  );
}
