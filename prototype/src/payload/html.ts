import type { DefaultNodeTypes, SerializedListItemNode } from '@payloadcms/richtext-lexical';
import {
  convertLexicalToHTML,
  type HTMLConverters,
  type HTMLConvertersFunction,
} from '@payloadcms/richtext-lexical/html';
import { cleanHtml, type HtmlOptions } from '../convert/html.ts';
import type { StoredRichText } from './stored-block.ts';

type Options = Pick<HtmlOptions, 'inline' | 'insideLink'>;

export function safeHtml(html: string, options: Options = {}): string {
  return cleanHtml(html, {
    ...options,
    resolveLink: (href) => ({ href, isGeneratedPage: false, newTab: false, nofollow: false }),
    resolveImage: (src) => ({ src, width: 0, height: 0 }),
    onRemoved: () => {},
  });
}

export function textToHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/** Payload stores a nested list as an item of its own. HTML puts it at the end of the item before it. */
const listConverters: Pick<HTMLConverters<DefaultNodeTypes>, 'list' | 'listitem'> = {
  list: ({ node, nodesToHTML }) => {
    const items: string[] = [];
    for (const [index, html] of nodesToHTML({ nodes: node.children }).entries()) {
      const isNestedList = (node.children[index] as SerializedListItemNode).children[0]?.type === 'list';
      const parent = isNestedList ? items.pop() : undefined;
      items.push((parent ?? '') + html);
    }
    return `<${node.tag}>${items.map((html) => `<li>${html}</li>`).join('')}</${node.tag}>`;
  },
  listitem: ({ node, nodesToHTML }) => nodesToHTML({ nodes: node.children }).join(''),
};

const blockConverters: HTMLConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...listConverters,
});

/** For text inside a paragraph or a link, where HTML allows no second paragraph. */
const inlineConverters: HTMLConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...listConverters,
  paragraph: ({ node, nodesToHTML, childIndex }) =>
    `${childIndex > 0 ? '<br />' : ''}${nodesToHTML({ nodes: node.children }).join('')}`,
});

export function richTextToHtml(data: StoredRichText, options: Options = {}): string {
  const html = convertLexicalToHTML({
    data: data as Parameters<typeof convertLexicalToHTML>[0]['data'],
    converters: options.inline ? inlineConverters : blockConverters,
    disableContainer: true,
  });
  return safeHtml(html, options);
}
