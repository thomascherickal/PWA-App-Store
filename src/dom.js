/** Builds elements from text nodes only, so catalog text can never inject markup. */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key === 'text') el.textContent = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

/** Replaces all children of a node. */
export const mount = (node, ...children) => node.replaceChildren(...children.flat());

/** Opens an app's URL in a new tab, safely. */
export const external = (href, label, props = {}) => h('a', { href, target: '_blank', rel: 'noopener noreferrer', ...props }, label);
