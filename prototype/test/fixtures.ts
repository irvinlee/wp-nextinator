import { convertSite } from '../src/convert/convert.ts';
import type { SavedPage, SavedSite } from '../src/convert/site.ts';
import type { PageNode, Style } from '../src/page-format.ts';

const IMAGE_URL = 'http://wordpress.example/wp-content/uploads/bread.png';

export const savedSite: SavedSite = {
  kit_settings: {
    system_colors: [
      { _id: 'primary', title: 'Primary', color: '#112233' },
      { _id: 'accent', title: 'Accent', color: '#445566' },
    ],
    system_typography: [{ _id: 'primary', typography_typography: 'custom', typography_font_family: 'Lato' }],
    viewport_md: 700,
    viewport_lg: 1100,
  },
  global_variables: {
    'e-gv-1': { label: 'brand', type: 'global-color-variable', value: { $$type: 'color', value: '#778899' } },
    'e-gv-2': { label: 'color-primary', type: 'global-color-variable', value: { $$type: 'color', value: '#112233' } },
  },
  images: [{ id: 5, url: IMAGE_URL, alt: 'Bread', width: 600, height: 400, sizes: {} }],
};

export function savedPage(elements: unknown, overrides: Partial<SavedPage> = {}): SavedPage {
  return { id: 1, slug: 'fixture', title: 'Fixture', status: 'publish', is_front_page: false, elements, ...overrides };
}

let nextId = 0;

export function olderWidget(widgetType: string, settings: unknown, extra: object = {}) {
  nextId += 1;
  return { id: `old${nextId}`, elType: 'widget', widgetType, settings, elements: [], ...extra };
}

export function newerElement(type: string, settings: object, variants: object[] = [], elements: unknown[] = []) {
  nextId += 1;
  const name = `e-new${nextId}-style`;
  const isWidget = !['e-flexbox', 'e-div-block'].includes(type);
  return {
    id: `new${nextId}`,
    ...(isWidget ? { elType: 'widget', widgetType: type } : { elType: type }),
    settings: { ...settings, classes: { $$type: 'classes', value: [name] } },
    elements,
    styles: { [name]: { id: name, label: 'local', type: 'class', variants } },
    version: '0.0',
  };
}

export function convertFixture(...elements: unknown[]) {
  const site = convertSite('test', savedSite, [savedPage(elements)]);
  const [page] = site.pages;
  if (!page) throw new Error('The fixture has no page.');
  return { site, page, nodes: page.nodes, details: site.report.map(({ kind, detail }) => `${kind}: ${detail}`) };
}

export function styleOf(node: PageNode | undefined, part = 'root'): Style {
  return (node?.styles as Record<string, Style> | undefined)?.[part] ?? {};
}

/** Made up, in the shape Elementor's editor saves: settings equal to their default are missing. */
export const savedByEditor = [
  olderWidget('icon-list', {
    icon_list: [
      { _id: 'a1', text: 'Rye' },
      { _id: 'a2', text: 'Oat' },
    ],
  }),
  olderWidget('heading', []),
  olderWidget('text-editor', []),
  olderWidget('button', { text: null }),
  olderWidget('image', []),
  olderWidget('tabs', {
    tabs: [
      { _id: 'b1', tab_title: 'Mornings' },
      { _id: 'b2', tab_content: '<p>By nine</p>' },
    ],
  }),
  olderWidget('tabs', []),
  ...['e-heading', 'e-paragraph', 'e-button', 'e-image'].map((type) => newerElement(type, {})),
];
