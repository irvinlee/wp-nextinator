import sanitizeHtml from 'sanitize-html';
import type { ImageFile, LinkTarget } from '../page-format.ts';

const INLINE_TAGS = 'a abbr b bdi bdo br cite code del em i ins kbd mark q s small span strong sub sup u wbr'.split(
  ' ',
);
const BLOCK_TAGS = [
  ...'address article aside blockquote dd div dl dt figcaption figure footer h1 h2 h3 h4 h5 h6 header hr'.split(' '),
  ...'img li main nav ol p pre section table tbody td tfoot th thead tr caption col colgroup ul'.split(' '),
];

const ATTRIBUTES: Record<string, string[]> = {
  '*': ['class', 'id', 'title', 'lang', 'dir', 'style'],
  a: ['href', 'target', 'rel'],
  img: ['src', 'alt', 'width', 'height'],
  ol: ['start', 'type', 'reversed'],
  td: ['colspan', 'rowspan'],
  th: ['colspan', 'rowspan', 'scope'],
  col: ['span'],
};

const SAFE_VALUE = /^[\w\s.,%#()'"-]+$/;
const STYLE_PROPERTIES = [
  ...'color background-color text-align font-size font-weight font-style font-family line-height'.split(' '),
  ...'letter-spacing text-decoration text-transform width height max-width float vertical-align'.split(' '),
  ...'margin margin-top margin-right margin-bottom margin-left'.split(' '),
  ...'padding padding-top padding-right padding-bottom padding-left list-style-type'.split(' '),
];

export type HtmlOptions = {
  inline?: boolean;
  insideLink?: boolean;
  curlQuotes?: boolean;
  resolveLink: (url: string) => LinkTarget | undefined;
  resolveImage: (url: string) => ImageFile | undefined;
  onRemoved: (what: string) => void;
};

export function cleanHtml(html: string, options: HtmlOptions): string {
  const { inline, insideLink, curlQuotes, resolveLink, resolveImage, onRemoved } = options;
  const allowedTags = [...INLINE_TAGS, ...(inline ? [] : BLOCK_TAGS)].filter((tag) => !(insideLink && tag === 'a'));
  const curler = createQuoteCurler();

  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes: ATTRIBUTES,
    allowedStyles: { '*': Object.fromEntries(STYLE_PROPERTIES.map((property) => [property, [SAFE_VALUE]])) },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: {
      '*': (tagName, attribs) => {
        if (BLOCK_TAGS.includes(tagName)) curler.startBlock();
        if (!allowedTags.includes(tagName)) onRemoved(`<${tagName}>`);
        for (const name of Object.keys(attribs)) {
          if (!ATTRIBUTES['*']?.includes(name) && !ATTRIBUTES[tagName]?.includes(name)) {
            onRemoved(`${name} on <${tagName}>`);
          }
        }
        for (const declaration of attribs.style?.split(';') ?? []) {
          if (declaration.trim() && !isAllowedStyle(declaration))
            onRemoved(`style "${declaration.trim()}" on <${tagName}>`);
        }
        return { tagName, attribs: rewriteUrls(tagName, attribs, resolveLink, resolveImage) };
      },
    },
    ...(curlQuotes && {
      textFilter: (text: string, tagName: string) =>
        ['code', 'pre', 'kbd'].includes(tagName) ? text : curler.curl(text),
    }),
  });
}

function isAllowedStyle(declaration: string): boolean {
  const [property = '', ...value] = declaration.split(':');
  return STYLE_PROPERTIES.includes(property.trim().toLowerCase()) && SAFE_VALUE.test(value.join(':').trim());
}

function rewriteUrls(
  tagName: string,
  { href, src, ...rest }: Record<string, string>,
  resolveLink: HtmlOptions['resolveLink'],
  resolveImage: HtmlOptions['resolveImage'],
): Record<string, string> {
  if (tagName === 'a' && href !== undefined) {
    const link = resolveLink(href);
    return link ? { ...rest, href: link.href } : rest;
  }
  if (tagName === 'img' && src !== undefined) {
    const image = resolveImage(src);
    return image ? { ...rest, src: image.src } : rest;
  }
  return rest;
}

/** WordPress saves straight quotes and shows curly ones. */
export function createQuoteCurler() {
  let previous = '';
  return {
    startBlock() {
      previous = '';
    },
    curl(text: string): string {
      const dashed = text
        .replaceAll('---', '\u2014')
        .replaceAll(' -- ', ' \u2014 ')
        .replaceAll('--', '\u2013')
        .replaceAll('...', '\u2026');
      let curled = '';
      for (const character of dashed) {
        const opens = previous === '' || /[\s([{\u2014\u201c\u2018]/.test(previous);
        if (character === "'") curled += opens ? '\u2018' : '\u2019';
        else if (character === '"') curled += opens ? '\u201c' : '\u201d';
        else curled += character;
        previous = character;
      }
      return curled;
    },
  };
}

export function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
