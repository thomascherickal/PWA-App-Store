import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8');

/** Loads index.html's body into the jsdom document, without running its scripts. */
export function loadPage() {
  document.head.innerHTML = '<meta name="theme-color" content="#000">';
  document.body.innerHTML = /<body>([\s\S]*)<\/body>/.exec(html)[1];
  window.location.hash = '';
  return document;
}

export const slotsOf = (doc) => ({
  toolbar: doc.getElementById('toolbar'),
  chips: doc.getElementById('chips'),
  count: doc.getElementById('count'),
  grid: doc.getElementById('grid'),
  recent: doc.getElementById('recent'),
  detail: doc.getElementById('detail'),
  theme: doc.getElementById('theme-slot'),
});

export const type = (input, value) => {
  input.value = value;
  input.dispatchEvent(new Event('input'));
};
export const choose = (select, value) => {
  select.value = value;
  select.dispatchEvent(new Event('change'));
};
export const tick = (box, checked) => {
  box.checked = checked;
  box.dispatchEvent(new Event('change'));
};
