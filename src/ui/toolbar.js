import { h } from '../dom.js';
import { SORT_KEYS } from '../search.js';

const SORT_LABELS = { relevance: 'Best match', name: 'Name A–Z', updated: 'Recently updated', added: 'Newest' };

/** Search box, sort menu and the PWA-only and favourites switches. */
export function toolbar(view, onChange) {
  const set = (patch) => onChange({ ...view, ...patch });
  const search = h('input', {
    id: 'search',
    type: 'search',
    class: 'input',
    placeholder: 'Search apps, tags, categories…  ( / )',
    'aria-label': 'Search apps',
    value: view.query,
    autocomplete: 'off',
  });
  search.addEventListener('input', () => set({ query: search.value }));
  const sort = h(
    'select',
    { id: 'sort', class: 'input', 'aria-label': 'Sort apps' },
    SORT_KEYS.map((k) => h('option', { value: k, selected: k === view.sort, text: SORT_LABELS[k] })),
  );
  sort.addEventListener('change', () => set({ sort: sort.value }));
  const toggle = (id, label, key) => {
    const box = h('input', { id, type: 'checkbox', checked: view[key] });
    box.addEventListener('change', () => set({ [key]: box.checked }));
    return h('label', { class: 'switch', for: id }, box, label);
  };
  return h(
    'div',
    { class: 'toolbar', role: 'search' },
    search,
    sort,
    toggle('pwa-only', 'Installable only', 'pwaOnly'),
    toggle('fav-only', 'Favourites', 'favOnly'),
  );
}

/** Category chips, "All" first. */
export function categoryChips(categories, active, total, onPick) {
  const chip = (name, count) =>
    h(
      'button',
      { type: 'button', class: 'chip chip--filter', 'aria-pressed': String(name === active), onclick: () => onPick(name) },
      `${name} `,
      h('span', { class: 'count', text: String(count) }),
    );
  return h(
    'div',
    { class: 'chips', role: 'group', 'aria-label': 'Categories' },
    chip('All', total),
    categories.map((c) => chip(c.name, c.count)),
  );
}
