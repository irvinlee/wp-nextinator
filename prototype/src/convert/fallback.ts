import type { UnconvertedNode } from '../page-format.ts';
import type { Reading } from './element.ts';
import { escapeHtml } from './html.ts';
import { isTyped } from './newer-format.ts';
import { code } from './report.ts';
import { isEmpty, isJson } from './values.ts';

const CONTENT_KEY =
  /(^|_)(title|text|content|caption|description|editor|html|name|label|heading|subtitle|excerpt|quote|paragraph|shortcode|job)$/;
const LAYOUT_KEY = /(^_)|color|typography|align|position|size|style|animation|background|class(es)?$|(^|_)icon$/;
const ICON_NAME = /^((fa[a-z]? )?fa|eicon)-[\w -]+$/;

/**
 * The saved data has settings but not the HTML that Elementor shows, so this
 * keeps values that look like text, links or images. All settings go in the report.
 */
export function keepAsHtml(reading: Reading, savedSettings: unknown): UnconvertedNode {
  const { element, site, note, placement, readChildren } = reading;
  note('widget', `${code(element.type)} with settings ${code(isEmpty(savedSettings) ? {} : savedSettings)}`);
  return {
    id: element.id,
    type: 'unconverted',
    source: element.type,
    html: site.html(contentOf(savedSettings).join('\n'), note),
    styles: { root: { base: { ...placement, 'max-width': '100%' } } },
    children: readChildren(),
  };
}

function contentOf(settings: unknown): string[] {
  if (Array.isArray(settings)) return settings.flatMap(contentOf);
  if (!isJson(settings)) return [];
  return Object.entries(settings).flatMap(([key, saved]) => {
    const value = isTyped(saved) ? saved.value : saved;
    if (isEmpty(value)) return [];
    if (typeof value === 'string') return isContent(key, value) ? [asBlock(value)] : [];
    if (isJson(value) && 'library' in value) return [];
    if (isJson(value) && typeof value.url === 'string' && value.url !== '') {
      const url = escapeHtml(value.url);
      if (/\.(png|jpe?g|gif|webp|avif)$/i.test(value.url)) {
        return [`<img src="${url}" alt="${escapeHtml(typeof value.alt === 'string' ? value.alt : '')}">`];
      }
      return [`<p><a href="${url}">${url}</a></p>`];
    }
    return contentOf(value);
  });
}

function isContent(key: string, value: string): boolean {
  if (/<[a-z][^>]*>/i.test(value)) return true;
  if (LAYOUT_KEY.test(key) || ICON_NAME.test(value)) return false;
  return CONTENT_KEY.test(key) || /\S\s+\S/.test(value);
}

function asBlock(value: string): string {
  return /<[a-z][^>]*>/i.test(value) ? value : `<p>${escapeHtml(value)}</p>`;
}
