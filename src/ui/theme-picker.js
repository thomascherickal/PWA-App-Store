import { h } from '../dom.js';
import { THEMES, nextTheme } from '../themes.js';

/** The look picker plus a one-tap button that steps through all six. */
export function themeControls(current, onSet) {
  const select = h(
    'select',
    { id: 'theme', class: 'input', 'aria-label': 'Look' },
    THEMES.map((t) => h('option', { value: t.id, title: t.blurb, selected: t.id === current, text: t.label })),
  );
  select.addEventListener('change', () => onSet(select.value));
  const cycle = h('button', { type: 'button', class: 'btn btn--icon', id: 'theme-cycle', title: 'Next look (T)', 'aria-label': 'Next look' }, '◐');
  cycle.addEventListener('click', () => {
    select.value = nextTheme(select.value);
    onSet(select.value);
  });
  return h('div', { class: 'theme-controls' }, select, cycle);
}
