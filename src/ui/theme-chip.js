import { h } from '../dom.js';
import { THEMES } from '../themes.js';

/** A compact row of six look swatches, small enough to sit inside the details dialog. */
export function themeChip(current, onSet) {
  const dots = THEMES.map((t) =>
    h('button', {
      type: 'button',
      class: 'theme-chip__dot',
      dataset: { look: t.id },
      title: `${t.label}: ${t.blurb}`,
      'aria-label': `${t.label} look`,
      'aria-pressed': String(t.id === current),
    }),
  );
  const chip = h('div', { class: 'theme-chip', role: 'group', 'aria-label': 'Look' }, h('span', { class: 'muted small', text: 'Look' }), dots);
  dots.forEach((dot) =>
    dot.addEventListener('click', () => {
      dots.forEach((d) => d.setAttribute('aria-pressed', String(d === dot)));
      onSet(dot.dataset.look);
    }),
  );
  return chip;
}
