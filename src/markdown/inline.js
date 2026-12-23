import { h, external } from '../dom.js';

const TOKEN = /`([^`]+)`|\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
const isHttp = (url) => /^https?:\/\//i.test(url);

/** Turns one line of Markdown into DOM nodes: code, bold, italic and http(s) links. Everything else is plain text. */
export function inline(text) {
  const nodes = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const [whole, code, bold, italic, label, url] = m;
    if (code) nodes.push(h('code', { text: code }));
    else if (bold) nodes.push(h('strong', {}, inline(bold)));
    else if (italic) nodes.push(h('em', {}, inline(italic)));
    else nodes.push(isHttp(url) ? external(url, label) : label);
    last = m.index + whole.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
