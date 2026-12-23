/** Catalog rules, shared by the browser and the Node scripts. */
export const CATEGORIES = Object.freeze(['Productivity', 'Content', 'Finance', 'Career', 'AI Tools', 'Learning', 'Utilities']);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const REQUIRED = ['slug', 'name', 'tagline', 'description', 'repo', 'url', 'category', 'pwa', 'updated', 'added'];

export function isHttpsUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

const optionalErrors = (app, at) => ('summary' in app && (typeof app.summary !== 'string' || !app.summary.trim()) ? [`${at}.summary must be text`] : []);

/** Returns a list of problems with one app entry; an empty list means it is valid. */
export function validateApp(app, index = 0) {
  const at = `apps[${index}]`;
  if (!app || typeof app !== 'object') return [`${at} must be an object`];
  const errors = REQUIRED.filter((key) => !(key in app)).map((key) => `${at}.${key} is required`);
  if (errors.length) return errors;
  if (!SLUG.test(app.slug)) errors.push(`${at}.slug must be kebab-case`);
  for (const key of ['name', 'tagline', 'description', 'repo']) {
    if (typeof app[key] !== 'string' || !app[key].trim()) errors.push(`${at}.${key} must be text`);
  }
  if (!isHttpsUrl(app.url)) errors.push(`${at}.url must be an https URL`);
  if (app.icon !== undefined && !isHttpsUrl(app.icon)) errors.push(`${at}.icon must be an https URL`);
  if (!CATEGORIES.includes(app.category)) errors.push(`${at}.category must be one of ${CATEGORIES.join(', ')}`);
  if (typeof app.pwa !== 'boolean') errors.push(`${at}.pwa must be true or false`);
  if ('tags' in app && !(Array.isArray(app.tags) && app.tags.every((t) => typeof t === 'string'))) {
    errors.push(`${at}.tags must be a list of text`);
  }
  errors.push(...optionalErrors(app, at));
  for (const key of ['updated', 'added']) {
    if (!DATE.test(app[key])) errors.push(`${at}.${key} must be YYYY-MM-DD`);
  }
  return errors;
}

/** Validates the whole catalog, including duplicate slugs and repos. */
export function validateCatalog(catalog) {
  if (!catalog || !Array.isArray(catalog.apps)) return ['catalog.apps must be a list'];
  const errors = catalog.apps.flatMap((app, i) => validateApp(app, i));
  for (const key of ['slug', 'repo']) {
    const seen = new Set();
    for (const app of catalog.apps) {
      const value = app?.[key];
      if (value === undefined) continue;
      if (seen.has(value)) errors.push(`duplicate ${key}: ${value}`);
      seen.add(value);
    }
  }
  return errors;
}
