// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { renderMarkdown } from '../../src/markdown.js';

const html = (md) => renderMarkdown(md).innerHTML;

describe('markdown renderer', () => {
  it('renders headings, paragraphs and lists', () => {
    const root = renderMarkdown('# One\n## Two\n### Three\nA para\nsecond line\n\n- a\n- b\n\n1. x\n2. y\n');
    expect([...root.children].map((c) => c.tagName)).toEqual(['H3', 'H4', 'H5', 'P', 'UL', 'OL']);
    expect(root.querySelector('p').textContent).toBe('A para second line');
    expect(root.querySelectorAll('ul li').length).toBe(2);
    expect(root.querySelectorAll('ol li').length).toBe(2);
  });
  it('renders inline bold, italic, code and nesting', () => {
    expect(html('**b** *i* `c` **a *n* z**')).toBe('<p><strong>b</strong> <em>i</em> <code>c</code> <strong>a <em>n</em> z</strong></p>');
  });
  it('splits paragraphs at block markers and tolerates CRLF and blanks', () => {
    const root = renderMarkdown('intro\r\n- item\r\nafter\n\n\n');
    expect([...root.children].map((c) => c.tagName)).toEqual(['P', 'UL', 'P']);
    expect(renderMarkdown('').children.length).toBe(0);
    expect(renderMarkdown(undefined).textContent).toBe('undefined');
  });
  it('opens http(s) links safely', () => {
    const a = renderMarkdown('[Site](https://example.com/x)').querySelector('a');
    expect(a.getAttribute('href')).toBe('https://example.com/x');
    expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    expect(a.getAttribute('target')).toBe('_blank');
  });
  it('drops javascript: and other schemes to plain text', () => {
    const root = renderMarkdown('[evil](javascript:alert(1)) [d](data:text/html,x) [m](mailto:a@b.c)');
    expect(root.querySelector('a')).toBeNull();
    expect(root.textContent).toContain('evil');
  });
  it('never turns markup into elements', () => {
    const root = renderMarkdown('<script>alert(1)</script> <img src=x onerror=alert(1)>\n\n- <b>x</b>\n\n# <i>h</i>');
    expect(root.querySelector('script, img, b, i')).toBeNull();
    expect(root.textContent).toContain('<script>alert(1)</script>');
  });
});
