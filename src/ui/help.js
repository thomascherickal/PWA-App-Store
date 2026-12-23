import { h } from '../dom.js';
import { SHORTCUTS } from '../shortcuts.js';

/** A small panel listing the keyboard shortcuts. */
export const shortcutsHelp = (onClose) => [
  h('div', { class: 'backdrop', onclick: onClose }),
  h(
    'div',
    { class: 'detail card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Keyboard shortcuts' },
    h('button', { type: 'button', class: 'detail__close', 'aria-label': 'Close shortcuts', onclick: onClose }, '×'),
    h('h2', { text: 'Keyboard shortcuts' }),
    h(
      'dl',
      { class: 'shortcuts' },
      SHORTCUTS.flatMap(([key, what]) => [h('dt', {}, h('kbd', { text: key })), h('dd', { text: what })]),
    ),
  ),
];
