/** Registers the store's own service worker and offers the store itself for install. */
export async function registerWorker(nav = globalThis.navigator) {
  if (!nav?.serviceWorker) return null;
  try {
    return await nav.serviceWorker.register('sw.js', { type: 'module', scope: './' });
  } catch {
    return null;
  }
}

/** Shows `button` when the browser offers to install the store, and installs on click. */
export function wireInstallButton(button, win = globalThis.window) {
  let deferred = null;
  win.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event;
    button.hidden = false;
  });
  button.addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    button.hidden = true;
  });
  win.addEventListener('appinstalled', () => {
    button.hidden = true;
  });
}
