import {createElement} from 'react';
// Rebuild supported formatting as React elements; discard attributes and active content.
export function renderInfoText(text: string) {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  const allowed = new Set([
    'H2',
    'H3',
    'P',
    'BR',
    'STRONG',
    'EM',
    'B',
    'I',
    'UL',
    'OL',
    'LI',
  ]);
  const walk = (node: Node, key: number): React.ReactNode => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent;
    if (!(node instanceof Element)) return null;
    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(node.tagName))
      return null;
    const children = Array.from(node.childNodes).map(walk);
    return allowed.has(node.tagName)
      ? createElement(node.tagName.toLowerCase(), { key }, ...children)
      : children;
  };
  return Array.from(doc.body.childNodes).map(walk);
}

