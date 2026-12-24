import type { Breakpoints, ImageFile, LinkTarget, Page, PageNode, Screen, Style } from '../page-format.ts';
import { richTextToHtml, safeHtml, textToHtml } from './html.ts';
import type { Media, Page as PayloadPage } from './payload-types.ts';
import { isSection, type StoredBlock, type StoredLink } from './stored-block.ts';

type Look<Tag> = { tag?: Tag; source?: string; inline?: boolean; hiddenOn?: Screen[]; styles?: Record<string, Style> };

/** `isPage` tells links to pages of this app from links to other addresses. */
export function fromPayload(doc: PayloadPage, isPage: (href: string) => boolean): Page {
  function toLink(link: StoredLink): LinkTarget | undefined {
    if (!link?.href) return undefined;
    const { href, newTab, nofollow } = link;
    return { href, isGeneratedPage: isPage(href), newTab: Boolean(newTab), nofollow: Boolean(nofollow) };
  }

  function toNode(block: StoredBlock, index: number): PageNode {
    const { tag, source, inline, hiddenOn, styles = {} } = (block.look ?? {}) as Look<never>;
    const base = { id: block.id?.replace(/[^\w-]/g, '') || `new-${index}`, styles, ...(hiddenOn && { hiddenOn }) };
    if (isSection(block)) {
      return { ...base, type: 'container', tag: tag ?? 'section', children: toNodes(block.children) };
    }
    switch (block.blockType) {
      case 'heading':
        return { ...base, type: 'heading', tag: tag ?? 'h2', html: toHtml(block), ...withLink(block.link) };
      case 'text': {
        const insideLink = Boolean(block.link?.href);
        const options = { inline: inline || tag === 'p' || insideLink, insideLink };
        const html = block.richText ? richTextToHtml(block.richText, options) : safeHtml(block.html ?? '', options);
        return { ...base, type: 'text', tag: tag ?? 'div', html, ...withLink(block.link) };
      }
      case 'image': {
        const caption = toHtml(block);
        return {
          ...base,
          type: 'image',
          image: toImage(block.image),
          alt: block.alt ?? '',
          ...(caption && { caption }),
          ...withLink(block.link),
        };
      }
      case 'button':
        return { ...base, type: 'button', html: toHtml(block), ...withLink(block.link) };
      case 'divider':
        return { ...base, type: 'divider' };
      case 'icon-list':
        return {
          ...base,
          type: 'icon-list',
          items: (block.items ?? []).map((item) => ({
            icon: item.icon ?? null,
            html: toHtml(item),
            ...withLink(item.link),
          })),
        };
      case 'tabs':
        return {
          ...base,
          type: 'tabs',
          items: (block.items ?? []).map(({ label, children }) => ({
            label: label ?? '',
            children: toNodes(children),
          })),
        };
      case 'unconverted':
      case 'inner-unconverted':
        return {
          ...base,
          type: 'unconverted',
          source: source ?? '',
          html: safeHtml(block.html ?? ''),
          children: 'children' in block ? toNodes(block.children) : [],
        };
    }
  }

  function withLink(value: StoredLink) {
    const link = toLink(value);
    return link && { link };
  }

  const toNodes = (blocks: StoredBlock[] | null | undefined): PageNode[] => (blocks ?? []).map(toNode);

  return {
    site: doc.site,
    slug: doc.slug,
    path: `/edited/${doc.slug}/`,
    title: doc.title,
    breakpoints: doc.breakpoints as unknown as Breakpoints,
    nodes: toNodes(doc.content as StoredBlock[]),
  };
}

function toHtml({ text, html }: { text?: string | null; html?: string | null }): string {
  if (html) return safeHtml(html, { inline: true });
  return textToHtml(text ?? '');
}

function toImage(media: number | Media | null | undefined): ImageFile | null {
  if (typeof media !== 'object' || !media?.url || !media.width || !media.height) return null;
  return { src: media.url, width: media.width, height: media.height };
}
