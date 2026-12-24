import { createHash } from 'node:crypto';
import { convertHTMLToLexical } from '@payloadcms/richtext-lexical';
import { JSDOM } from 'jsdom';
import type { SanitizedConfig } from 'payload';
import {
  childrenOf,
  type ImageFile,
  type LinkTarget,
  type Page,
  type PageNode,
  type Style,
  type TextNode,
} from '../page-format.ts';
import { type Area, LEVELS, sectionSlug } from './blocks.ts';
import { richTextToHtml, textToHtml } from './html.ts';
import type { Page as PayloadPage } from './payload-types.ts';
import { editorConfig } from './rich-text.ts';
import { isInline, looksTheSame } from './same-look.ts';
import type { StoredBlock, StoredRichText } from './stored-block.ts';

export type PageData = Pick<PayloadPage, 'title' | 'slug' | 'site' | 'breakpoints' | 'content'>;

export type Site = {
  findImage: (image: ImageFile) => number | null;
  cssVariables: ReadonlyMap<string, string>;
};

/** Payload gives a copied block new IDs only when the old ones are 24 hexadecimal digits, like its own. */
export function blockId(page: Page, nodeId: string): string {
  return createHash('sha256').update(`${page.path} ${nodeId}`).digest('hex').slice(0, 24);
}

export async function toPayload(page: Page, config: SanitizedConfig, site: Site): Promise<PageData> {
  const editor = await editorConfig(config);

  function toRichText(html: string, inline: boolean): StoredRichText {
    const known = html.replace(/<(\/?)del>/g, '<$1s>');
    const data = convertHTMLToLexical({ editorConfig: editor, html: inline ? `<p>${known}</p>` : known, JSDOM });
    return data as unknown as StoredRichText;
  }

  /** The editor drops what it doesn't know, so text that would look different stays HTML. */
  function toText({ html, tag, link, styles }: TextNode) {
    const mustBeInline = tag === 'p' || link !== undefined;
    const inline = mustBeInline || isInline(html);
    const richText = toRichText(html, inline);
    const isRegularWeight = usesRegularWeight(styles.root, site.cssVariables);
    const isEditable = looksTheSame(richTextToHtml(richText, { inline }), html, isRegularWeight);
    return isEditable
      ? { look: inline && !mustBeInline ? { inline } : {}, content: { richText } }
      : { look: {}, content: { html } };
  }

  function toBlock(node: PageNode, area: Area, level: number): StoredBlock {
    const { id, styles, hiddenOn } = node;
    const base = { id: blockId(page, id), blockName: nameOf(node) };
    const look = { styles, ...(hiddenOn && { hiddenOn }) };
    switch (node.type) {
      case 'container':
        if (level > LEVELS) throw new Error(`${page.path} has more than ${LEVELS} levels of sections, at ${id}.`);
        return {
          ...base,
          blockType: sectionSlug(area, level),
          look: { ...look, tag: node.tag },
          children: toBlocks(node.children, area, level + 1),
        };
      case 'heading':
        return {
          ...base,
          blockType: 'heading',
          look: { ...look, tag: node.tag },
          ...plainText(node.html),
          link: node.link && toLink(node.link),
        };
      case 'text': {
        const text = toText(node);
        return {
          ...base,
          blockType: 'text',
          look: { ...look, ...text.look, tag: node.tag },
          ...text.content,
          link: node.link && toLink(node.link),
        };
      }
      case 'image':
        return {
          ...base,
          blockType: 'image',
          look,
          image: node.image && site.findImage(node.image),
          alt: node.alt,
          ...plainText(node.caption ?? ''),
          link: node.link && toLink(node.link),
        };
      case 'button':
        return {
          ...base,
          blockType: 'button',
          look,
          ...plainText(node.html),
          link: node.link && toLink(node.link),
        };
      case 'divider':
        return { ...base, blockType: 'divider', look };
      case 'icon-list':
        return {
          ...base,
          blockType: 'icon-list',
          look,
          items: node.items.map(({ html, icon, link }) => ({
            ...plainText(html),
            icon: icon as 'fas fa-check' | null,
            link: link && toLink(link),
          })),
        };
      case 'tabs':
        if (area === 'inner') throw new Error(`${page.path} has tabs inside tabs or an unconverted part, at ${id}.`);
        return {
          ...base,
          blockType: 'tabs',
          look,
          items: node.items.map(({ label, children }) => ({ label, children: toBlocks(children, 'inner', 1) })),
        };
      case 'unconverted': {
        const part = { ...base, look: { ...look, source: node.source }, html: node.html };
        if (area === 'page') {
          return { ...part, blockType: 'unconverted', children: toBlocks(node.children, 'inner', 1) };
        }
        if (node.children.length > 0) {
          throw new Error(`${page.path} has an unconverted part with content inside tabs or another part, at ${id}.`);
        }
        return { ...part, blockType: 'inner-unconverted' };
      }
    }
  }

  function toBlocks(nodes: PageNode[], area: Area, level: number): StoredBlock[] {
    return nodes.map((node) => toBlock(node, area, level));
  }

  const { title, slug, breakpoints, nodes } = page;
  return { title, slug, site: page.site, breakpoints, content: toBlocks(nodes, 'page', 1) as PageData['content'] };
}

/** Whether the text has the normal weight on every screen, as far as its own styles tell. */
function usesRegularWeight(style: Style | undefined, cssVariables: Site['cssVariables']): boolean {
  const isRegular = (weight: string | undefined) => {
    const variable = /^var\((--[\w-]+)\)$/.exec(weight ?? '')?.[1];
    return ['400', 'normal'].includes((variable ? cssVariables.get(variable) : weight) ?? '');
  };
  const { base, ...others } = style ?? {};
  return (
    isRegular(base?.['font-weight']) &&
    Object.values(others).every((css) => css['font-weight'] === undefined || isRegular(css['font-weight']))
  );
}

function toLink({ href, newTab, nofollow }: LinkTarget) {
  return { href, newTab, nofollow };
}

function plainText(html: string) {
  const text = JSDOM.fragment(html).textContent ?? '';
  return textToHtml(text) === html ? { text } : { html };
}

/** What an editor sees on a closed block: its first text. */
function nameOf(node: PageNode): string {
  if (node.type === 'image') return node.alt;
  if (node.type === 'icon-list') return plain(node.items[0]?.html ?? '');
  if (node.type === 'tabs') return node.items.map((item) => item.label).join(', ');
  if ('html' in node && node.html) return plain(node.html);
  for (const child of childrenOf(node)) {
    const name = nameOf(child);
    if (name) return name;
  }
  return '';
}

function plain(html: string): string {
  const spaced = html.replace(/<br\b|<\/(p|li|h\d)>/g, ' $&');
  const text = (JSDOM.fragment(spaced).textContent ?? '').replace(/\s+/g, ' ').trim();
  return text.length > 40 ? `${text.slice(0, 40).trimEnd()}\u2026` : text;
}
