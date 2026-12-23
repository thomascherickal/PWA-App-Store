/** Works out the browser and gives honest install steps; browsers only install a PWA from its own page. */
export function detectPlatform(ua = '', maxTouchPoints = 0) {
  const isIpad = /Macintosh/.test(ua) && maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || isIpad) return 'ios';
  if (/Android/.test(ua)) return /SamsungBrowser/.test(ua) ? 'samsung' : 'android';
  if (/Edg\//.test(ua)) return 'edge';
  if (/Firefox\//.test(ua)) return 'firefox';
  if (/Chrome\//.test(ua)) return 'chrome';
  if (/Safari\//.test(ua)) return 'safari';
  return 'other';
}

const STEPS = {
  chrome: [
    'Open the app.',
    'Click the install icon at the right of the address bar, or open the ⋮ menu and choose "Cast, save and share" then "Install page as app".',
    'Confirm with Install.',
  ],
  edge: [
    'Open the app.',
    'Click the "App available" icon in the address bar, or open the … menu and choose Apps then "Install this site as an app".',
    'Confirm with Install.',
  ],
  android: ['Open the app in Chrome.', 'Tap ⋮ then "Add to Home screen" or "Install app".', 'Confirm with Install.'],
  samsung: ['Open the app in Samsung Internet.', 'Tap the menu then "Add page to" and choose "Home screen".'],
  ios: ['Open the app in Safari.', 'Tap the Share button.', 'Choose "Add to Home Screen", then Add.'],
  safari: ['Open the app in Safari on macOS.', 'Choose File then "Add to Dock".'],
  firefox: ['Open the app.', 'Firefox can pin it as a web app where your version supports it; otherwise open it in Chrome, Edge or Safari to install.'],
  other: ['Open the app.', "Use your browser's menu to install it or add it to your home screen."],
};

const NOT_PWA = [
  'This one is a web app, not an installable PWA yet.',
  'Open it, then bookmark it or add a shortcut to your home screen from the browser menu.',
];

/** The steps to show for an app on the given platform. */
export const installSteps = (app, platform) => (app.pwa ? (STEPS[platform] ?? STEPS.other) : NOT_PWA);

export const PLATFORM_LABELS = Object.freeze({
  chrome: 'Chrome',
  edge: 'Edge',
  android: 'Android',
  samsung: 'Samsung Internet',
  ios: 'iPhone and iPad',
  safari: 'Safari',
  firefox: 'Firefox',
  other: 'your browser',
});

/** The app URL with a hint that the user came to install it. */
export function installUrl(app) {
  const url = new URL(app.url);
  url.searchParams.set('source', 'pwa-store');
  return url.toString();
}
