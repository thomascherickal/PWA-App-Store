import { h } from '../dom.js';
import { THEMES } from '../themes.js';

/** The splash overlay: the store's icon and name, a tagline, the look on show and one dot per look.
    It repeats what the header says, so it is hidden from screen readers. */
export function splashView() {
  const look = h('p', { class: 'splash__look' });
  const tagline = h('p', { class: 'splash__tagline', text: 'Every app by Thomas Cherickal' });
  const dots = THEMES.map((t) => h('span', { class: 'splash__dot', dataset: { look: t.id } }));
  const node = h(
    'div',
    { class: 'splash', 'aria-hidden': 'true' },
    h(
      'div',
      { class: 'splash__pane' },
      h('img', { class: 'splash__icon', src: 'icons/icon.svg', alt: '', width: 112, height: 112 }),
      h('p', { class: 'splash__name', text: 'PWA App Store' }),
      tagline,
      look,
      h('div', { class: 'splash__dots' }, dots),
    ),
  );
  /** A fresh span each time, so the look's name fades in again. */
  const show = (theme) => {
    look.replaceChildren(h('span', { text: theme.label }));
    for (const dot of dots) dot.classList.toggle('is-on', dot.dataset.look === theme.id);
  };
  const setTagline = (text) => {
    tagline.textContent = text;
  };
  return { node, show, setTagline };
}
