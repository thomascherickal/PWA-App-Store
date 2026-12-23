import { h } from './dom.js';
import { inline } from './markdown/inline.js';

const HEADING = /^(#{1,3}) +(.*)$/;
const BULLET = /^[-*] +(.*)$/;
const NUMBER = /^\d+\. +(.*)$/;

/** Collects consecutive lines matching `pattern` into one list. */
function list(lines, start, pattern, tag) {
  const items = [];
  let i = start;
  for (let m; i < lines.length && (m = pattern.exec(lines[i])); i++) items.push(h('li', {}, inline(m[1])));
  return [h(tag, {}, items), i];
}

/** Collects lines up to the next blank line or block marker into a paragraph. */
function paragraph(lines, start) {
  let i = start;
  const text = [];
  while (i < lines.length && lines[i].trim() && !(i > start && [HEADING, BULLET, NUMBER].some((p) => p.test(lines[i])))) text.push(lines[i++].trim());
  return [h('p', {}, inline(text.join(' '))), i];
}

/** Renders Markdown text into a DOM fragment of elements. Builds nodes only, so markup in the text stays text. */
export function renderMarkdown(source) {
  const lines = String(source).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    let heading;
    let block;
    if (!line.trim()) i++;
    else if ((heading = HEADING.exec(line))) {
      out.push(h(`h${heading[1].length + 2}`, { class: 'md-h' }, inline(heading[2])));
      i++;
    } else {
      const [tag, pattern] = BULLET.test(line) ? ['ul', BULLET] : NUMBER.test(line) ? ['ol', NUMBER] : [];
      [block, i] = tag ? list(lines, i, pattern, tag) : paragraph(lines, i);
      out.push(block);
    }
  }
  return h('div', { class: 'md' }, out);
}
