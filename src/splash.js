import { THEMES, applyTheme } from './themes.js';
import { splashView } from './ui/splash.js';

/** Milliseconds: each look on show, the settled look's hold, and the fade out. About 3 s in all. */
export const TIMING = Object.freeze({ step: 380, hold: 320, fade: 420 });
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** What a splash that never shows hands back. */
const idle = () => ({ done: Promise.resolve(), skip: () => {}, reapply: () => {}, setTagline: () => {} });

/**
 * Shows the launch splash: every look in picker order, then the visitor's own look (`settle()`,
 * Dark when they never picked one), then a fade. A click, tap or key press skips to the end.
 * Looks are only applied, never saved. With reduced motion asked for, nothing is shown.
 */
export function showSplash(win, settle, timing = TIMING) {
  if (win.matchMedia?.(REDUCED_MOTION)?.matches) return idle();
  const doc = win.document;
  const root = doc.documentElement;
  const view = splashView();
  let next = 0;
  let current;
  let timer;
  let finished = false;
  let resolve;
  const done = new Promise((r) => (resolve = r));

  const look = (id) => {
    const theme = applyTheme(id, doc);
    current = theme.id;
    view.show(theme);
  };
  const end = () => {
    view.node.remove();
    root.classList.remove('is-splashing');
    applyTheme(settle(), doc);
    resolve();
  };
  const finish = (hold) => {
    if (finished) return;
    finished = true;
    win.clearTimeout(timer);
    doc.removeEventListener('keydown', skip);
    look(settle());
    timer = win.setTimeout(() => {
      view.node.classList.add('is-leaving');
      win.setTimeout(end, timing.fade);
    }, hold);
  };
  function skip() {
    finish(0);
  }
  const step = () => {
    if (next === THEMES.length) return finish(timing.hold);
    look(THEMES[next++].id);
    timer = win.setTimeout(step, timing.step);
  };

  root.classList.add('is-splashing');
  doc.body.append(view.node);
  view.node.addEventListener('click', skip);
  doc.addEventListener('keydown', skip);
  step();
  return { done, skip, reapply: () => applyTheme(current, doc), setTagline: view.setTagline };
}
