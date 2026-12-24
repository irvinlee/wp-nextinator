import { JSDOM } from 'jsdom';

const BLOCK_TAGS = [
  ...'address article aside blockquote dd div dl dt figcaption figure footer h1 h2 h3 h4 h5 h6 header hr'.split(' '),
  ...'li main nav ol p pre section table tbody td tfoot th thead tr caption col colgroup ul'.split(' '),
];
const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
const SAME_AS: Record<string, string> = {
  b: 'bold',
  strong: 'bold',
  i: 'italic',
  em: 'italic',
  u: 'underline',
  s: 'strike',
  del: 'strike',
};
const SAME_STYLE: Record<string, string> = {
  'font-weight:bold': 'bold',
  'font-weight:700': 'bold',
  'font-style:italic': 'italic',
  'text-decoration:underline': 'underline',
  'text-decoration:line-through': 'strike',
};

export function isInline(html: string): boolean {
  return JSDOM.fragment(html).querySelector(BLOCK_TAGS.join(',')) === null;
}

/**
 * Whether two texts look the same, whatever their tags, their order and the space that browsers ignore. Anything
 * unknown counts as a difference. `isRegularWeight` tells that text here has weight 400 without any markup.
 */
export function looksTheSame(a: string, b: string, isRegularWeight = false): boolean {
  return JSON.stringify(describe(a, isRegularWeight)) === JSON.stringify(describe(b, isRegularWeight));
}

type Run = { text: string; marks: string[] };

/** The blocks of a text, and in between the text with everything that changes its look. */
function describe(html: string, isRegularWeight: boolean): (string | Run)[] {
  const parts: (string | Run)[] = [];
  const last = () => parts.at(-1);

  function addText(text: string, marks: string[]) {
    const previous = last();
    const startsLine = typeof previous !== 'object' || previous.text.endsWith(' ');
    const shown = startsLine ? text.replace(/^ /, '') : text;
    if (!shown) return;
    if (typeof previous === 'object' && String(previous.marks) === String(marks)) previous.text += shown;
    else parts.push({ text: shown, marks });
  }

  function endLine() {
    const previous = last();
    if (typeof previous !== 'object') return;
    previous.text = previous.text.replace(/ $/, '');
    if (!previous.text) {
      parts.pop();
      endLine();
    }
  }

  function visit(node: Node, marks: string[]) {
    if (node.nodeType === node.TEXT_NODE) return addText((node.textContent ?? '').replace(/[ \t\n\r\f]+/g, ' '), marks);
    const element = node as Element;
    const tag = element.localName;
    if (tag === 'br' && element.attributes.length === 0) {
      endLine();
      parts.push('<br>');
      return;
    }
    if (BLOCK_TAGS.includes(tag)) {
      endLine();
      parts.push(`<${[tag, ...attributesOf(element)].join(' ')}>`);
      for (const child of element.childNodes) visit(child, marks);
      endLine();
      parts.push(`</${tag}>`);
      return;
    }
    const inner = [...new Set([...marks, ...marksOf(element, marks, isRegularWeight)])].sort();
    if (!element.hasChildNodes() && inner.some((mark) => mark.includes(' '))) parts.push(`<${inner.join(', ')}>`);
    for (const child of element.childNodes) visit(child, inner);
  }

  for (const node of JSDOM.fragment(html).childNodes) visit(node, []);
  endLine();
  return parts;
}

function marksOf(element: Element, outside: string[], isRegularWeight: boolean): string[] {
  const tag = element.localName;
  const attributes = attributesOf(element);
  if (tag === 'a') {
    // A line drawn outside the link has the color of the text, not of the link.
    const lines = outside.filter((mark) => mark === 'underline' || mark === 'strike').map((mark) => `${mark} outside`);
    return [['a', ...attributes].join(' '), ...lines];
  }
  if (tag === 'span') {
    const isAlreadyRegular = isRegularWeight && !outside.includes('bold') && !element.closest(HEADINGS.join(','));
    return attributes.flatMap((attribute) => {
      if (isAlreadyRegular && /^style font-weight:(400|normal)$/.test(attribute)) return [];
      return SAME_STYLE[attribute.replace('style ', '')] ?? `span ${attribute}`;
    });
  }
  const same = SAME_AS[tag];
  return same && attributes.length === 0 ? [same] : [[tag, ...attributes].join(' ')];
}

/** Every attribute, and every style on its own, in a fixed order. `noopener` changes nothing that shows. */
function attributesOf(element: Element): string[] {
  return [...element.attributes]
    .flatMap(({ name, value }) => {
      if (name === 'style') {
        const styles = value.split(';').map((style) => style.replace(/\s*:\s*/, ':').trim());
        return styles.filter(Boolean).map((style) => `style ${style}`);
      }
      if (name !== 'rel') return `${name}="${value}"`;
      const kept = value.split(/\s+/).filter((word) => !['', 'noopener', 'noreferrer'].includes(word));
      return kept.length > 0 ? `rel="${kept.sort().join(' ')}"` : [];
    })
    .sort();
}
