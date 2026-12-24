import { type Css, childrenOf, type Page, type PageNode } from '../page-format.ts';
import type { ElementReader, Reading, SavedElement } from './element.ts';
import { keepAsHtml } from './fallback.ts';
import { isTyped, newerFormatReaders } from './newer-format.ts';
import { olderFormatReaders } from './older-format.ts';
import { code, type ReportEntry, type WidgetCount } from './report.ts';
import { Settings } from './settings.ts';
import { isPublished, type Note, reportRemaining, type SavedPage, type SavedSite, Site } from './site.ts';
import { themeToCss } from './theme.ts';
import { isEmpty, isJson, type Json } from './values.ts';

export type ConvertedSite = {
  name: string;
  pages: Page[];
  drafts: Page[];
  themeCss: string;
  fonts: Set<string>;
  images: Map<string, string>;
  report: ReportEntry[];
  widgets: WidgetCount[];
};

export function convertSite(name: string, saved: SavedSite, savedPages: SavedPage[]): ConvertedSite {
  const report: ReportEntry[] = [];
  const widgets = new Map<string, WidgetCount>();
  const site = new Site(name, saved, savedPages, (kind, detail) =>
    report.push({ site: name, page: '', element: '', kind, detail }),
  );

  const convert = (page: SavedPage): Page => ({
    site: name,
    slug: page.slug,
    path: site.pathOf(page),
    title: page.title,
    breakpoints: site.breakpoints,
    nodes: convertElements(
      page.elements,
      {},
      {
        site,
        noteFor: (element) => (kind, detail) => report.push({ site: name, page: page.slug, element, kind, detail }),
        count(type, format, converted) {
          const key = `${type} ${format} ${converted}`;
          const found = widgets.get(key) ?? { type, format, converted, count: 0 };
          widgets.set(key, { ...found, count: found.count + 1 });
        },
      },
    ),
  });

  const pages: Page[] = [];
  const drafts: Page[] = [];
  for (const savedPage of savedPages) {
    if (!/^[\w%-]+$/.test(savedPage.slug))
      throw new Error(`The page address ${JSON.stringify(savedPage.slug)} is not valid.`);
    const page = convert(savedPage);
    const lost = missingElements(savedPage.elements, page.nodes);
    if (lost.length > 0) throw new Error(`${name}/${page.slug} lost elements: ${lost.join(', ')}`);
    if (isPublished(savedPage)) {
      pages.push(page);
    } else {
      drafts.push(page);
      report.push({
        site: name,
        page: page.slug,
        element: '',
        kind: 'page',
        detail: `Its status is ${code(savedPage.status)}`,
      });
    }
  }

  return {
    name,
    pages,
    drafts,
    themeCss: themeToCss(name, site.theme),
    fonts: site.theme.fonts,
    images: site.usedImages,
    report,
    widgets: [...widgets.values()],
  };
}

export function savedElementIds(elements: unknown): string[] {
  if (!Array.isArray(elements)) return [];
  return elements.filter(isJson).flatMap((element) => [String(element.id), ...savedElementIds(element.elements)]);
}

export function convertedElementIds(nodes: PageNode[]): string[] {
  return nodes.flatMap((node) => [node.id, ...convertedElementIds(childrenOf(node))]);
}

function missingElements(elements: unknown, nodes: PageNode[]): string[] {
  const converted = new Set(convertedElementIds(nodes));
  return savedElementIds(elements).filter((id) => !converted.has(id));
}

/** Names shown in Elementor's editor, never on the page. */
const EDITOR_ONLY_SETTINGS = ['_title'];

type Context = {
  site: Site;
  noteFor: (element: string) => Note;
  count: (type: string, format: WidgetCount['format'], converted: boolean) => void;
};

function convertElements(elements: unknown, placement: Css, context: Context): PageNode[] {
  if (isEmpty(elements)) return [];
  if (!Array.isArray(elements) || !elements.every(isJson)) throw new Error('Saved elements must be a list of objects.');
  return elements.map((element) => convertElement(element, placement, context));
}

function convertElement(saved: Json, placement: Css, context: Context): PageNode {
  const { id, elType, widgetType, settings: savedSettings, elements, styles, version, isInner, ...others } = saved;
  if (typeof id !== 'string' || !/^[\w-]+$/.test(id))
    throw new Error(`The element ID ${JSON.stringify(id)} is not valid.`);

  const isWidget = elType === 'widget';
  const type = String(isWidget ? widgetType : elType);
  const element: SavedElement = { id, type, isWidget, elements, styles: isJson(styles) ? styles : {} };
  const format = isNewerFormat(saved) ? 'newer' : 'older';
  const note = context.noteFor(id);
  const reading: Reading = {
    element,
    settings: new Settings(savedSettings),
    site: context.site,
    note,
    placement,
    readChildren: (childPlacement = {}) => convertElements(elements, childPlacement, context),
  };

  reading.settings.ignore(...EDITOR_ONLY_SETTINGS);

  const node = findReader(type, format)?.(reading);
  context.count(type, format, node !== undefined);
  for (const [key, value] of Object.entries(others)) {
    if (!isEmpty(value)) note('setting', `Element field ${code(key)} = ${code(value)}`);
  }
  if (!node) {
    if (!isEmpty(styles)) note('setting', `Styles ${code(styles)}`);
    return keepAsHtml(reading, savedSettings);
  }

  reportRemaining(reading.settings, note);
  return node;
}

/** Elementor 4 elements have a format version, their own styles or typed settings. */
export function isNewerFormat(element: Json): boolean {
  const settings = isJson(element.settings) ? Object.values(element.settings) : [];
  return typeof element.version === 'string' || isJson(element.styles) || settings.some(isTyped);
}

function findReader(type: string, format: WidgetCount['format']): ElementReader | undefined {
  const readers = format === 'newer' ? newerFormatReaders : olderFormatReaders;
  return Object.hasOwn(readers, type) ? readers[type] : undefined;
}
