/** Hash routes: "#/app/<slug>" opens an app's details; anything else is the grid. */
export function parseRoute(hash = '') {
  const match = /^#\/app\/([a-z0-9-]+)$/.exec(hash);
  return match ? { view: 'app', slug: match[1] } : { view: 'grid' };
}

export const appHref = (slug) => `#/app/${slug}`;

/** Calls onChange with the current route now and whenever the hash changes. */
export function watchRoute(onChange, win = globalThis.window) {
  const fire = () => onChange(parseRoute(win.location.hash));
  win.addEventListener('hashchange', fire);
  fire();
  return () => win.removeEventListener('hashchange', fire);
}
