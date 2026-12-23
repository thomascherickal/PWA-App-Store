/** localStorage that never throws (private mode, quota, disabled storage). */
export function createStorage(backend = globalThis.localStorage, prefix = 'pwa-store:') {
  return {
    get(key, fallback) {
      try {
        const raw = backend?.getItem(prefix + key);
        return raw === null || raw === undefined ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        backend?.setItem(prefix + key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
  };
}
