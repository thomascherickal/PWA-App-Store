/** Keyboard shortcuts: "/" or Ctrl/⌘+K search, "T" next look, "F" favourites, "?" help, Esc closes. */
export const SHORTCUTS = Object.freeze([
  ['/ or Ctrl+K', 'Search'],
  ['T', 'Next look'],
  ['F', 'Show favourites'],
  ['?', 'Show shortcuts'],
  ['Esc', 'Close details or clear search'],
]);

const typing = (target) => target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable);

/** Maps a key event to an action name, or null. */
export function actionFor(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') return 'search';
  if (event.key === 'Escape') return 'escape';
  if (typing(event.target) || event.ctrlKey || event.metaKey || event.altKey) return null;
  return { '/': 'search', t: 'theme', T: 'theme', f: 'favorites', F: 'favorites', '?': 'help' }[event.key] ?? null;
}

/** Listens for shortcuts and runs the matching handler. */
export function bindShortcuts(handlers, target = globalThis.document) {
  const onKey = (event) => {
    const action = actionFor(event);
    if (!action || !handlers[action]) return;
    event.preventDefault();
    handlers[action]();
  };
  target.addEventListener('keydown', onKey);
  return () => target.removeEventListener('keydown', onKey);
}
