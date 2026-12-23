import { describe, it, expect } from 'vitest';
import { createStorage } from '../../src/storage.js';
import { createState, RECENT_LIMIT } from '../../src/state.js';
import { memoryStorage } from '../helpers/fixtures.js';

describe('createStorage', () => {
  it('round-trips JSON under a prefix', () => {
    const backend = memoryStorage();
    const s = createStorage(backend);
    expect(s.set('k', { a: 1 })).toBe(true);
    expect(backend.map.get('pwa-store:k')).toBe('{"a":1}');
    expect(s.get('k')).toEqual({ a: 1 });
    expect(s.get('missing', 'fb')).toBe('fb');
  });
  it('never throws when storage fails or holds junk', () => {
    const s = createStorage(memoryStorage(true));
    expect(s.set('k', 1)).toBe(false);
    expect(s.get('k', 'fb')).toBe('fb');
    const junk = memoryStorage();
    junk.setItem('pwa-store:k', '{oops');
    expect(createStorage(junk).get('k', 0)).toBe(0);
  });
  it('treats a missing backend as empty', () => {
    const s = createStorage(undefined);
    expect(s.get('k', 'fb')).toBe('fb');
    expect(s.set('k', 1)).toBe(true);
  });
  it('uses localStorage by default', () => {
    globalThis.localStorage = memoryStorage();
    expect(createStorage().set('x', 1)).toBe(true);
    delete globalThis.localStorage;
  });
});

describe('createState', () => {
  it('toggles favourites and persists them', () => {
    const storage = createStorage(memoryStorage());
    const state = createState(storage);
    expect(state.toggleFavorite('a')).toBe(true);
    expect(state.isFavorite('a')).toBe(true);
    expect(createState(storage).favorites()).toEqual(['a']);
    expect(state.toggleFavorite('a')).toBe(false);
    expect(state.favorites()).toEqual([]);
  });
  it('keeps the most recent apps first, without repeats, up to the limit', () => {
    const state = createState(createStorage(memoryStorage()));
    for (const s of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'b']) state.markOpened(s);
    expect(state.recent()).toEqual(['b', 'g', 'f', 'e', 'd', 'c']);
    expect(state.recent()).toHaveLength(RECENT_LIMIT);
  });
  it('remembers the look and repairs bad saved data', () => {
    const backend = memoryStorage();
    backend.setItem('pwa-store:favorites', '"x"');
    backend.setItem('pwa-store:recent', '5');
    const state = createState(createStorage(backend));
    expect(state.favorites()).toEqual([]);
    expect(state.recent()).toEqual([]);
    expect(state.theme()).toBeNull();
    state.setTheme('techno');
    expect(state.theme()).toBe('techno');
  });
  it('builds its own storage by default', () => {
    globalThis.localStorage = memoryStorage();
    expect(createState().favorites()).toEqual([]);
    delete globalThis.localStorage;
  });
});
