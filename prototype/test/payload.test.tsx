import { isValidObjectIdHex } from 'payload/shared';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { SavedPage } from '../src/components/saved-page';
import { childrenOf, type Page, type PageNode } from '../src/page-format.ts';
import { listPages } from '../src/pages.ts';
import { checkAddress } from '../src/payload/address.ts';
import { cssVariablesOf } from '../src/payload/css-variables.ts';
import { fromPayload } from '../src/payload/from-payload.ts';
import type { Page as PayloadPage } from '../src/payload/payload-types.ts';
import { editorConfig } from '../src/payload/rich-text.ts';
import { looksTheSame } from '../src/payload/same-look.ts';
import type { StoredBlock } from '../src/payload/stored-block.ts';
import { blockId, type PageData, toPayload } from '../src/payload/to-payload.ts';
import { formattedText } from './formatted-text.ts';
import { startPayload, type TestPayload } from './test-payload.ts';

const pagePaths = listPages().map(({ path }) => path);
const isPage = (href: string) => pagePaths.includes(href);

let payload: TestPayload;
beforeAll(async () => {
  payload = await startPayload();
}, 60_000);
afterAll(() => payload.stop());

function storedPage(content: unknown[]): PayloadPage {
  return {
    id: 1,
    title: 'Fixture',
    slug: 'fixture',
    site: 'test',
    breakpoints: { tabletMax: 1024, mobileMax: 767 },
    content: content as PayloadPage['content'],
    updatedAt: '',
    createdAt: '',
  };
}

function show(content: unknown[]): string {
  return renderToStaticMarkup(<SavedPage page={fromPayload(storedPage(content), isPage)} />);
}

function convert(page: Page): Promise<PageData> {
  const cssVariables = page.site === 'test' ? new Map([['--weight', '400']]) : cssVariablesOf(page.site);
  return toPayload(page, payload.config, { findImage: ({ src }) => payload.uploadOf(src), cssVariables });
}

/** Loads a page into a real database, then saves it twice more with only its title changed. */
async function throughPayload(page: Page): Promise<{ stored: StoredBlock[]; nodes: PageNode[] }> {
  await payload.uploadImagesOf(page.nodes);
  let saved = await payload.savePage(await convert(page));
  for (const title of ['Second title', 'Third title']) saved = await payload.changePage(saved.id, { ...saved, title });
  const { nodes } = fromPayload(await payload.readPage(saved.id), isPage);
  return { stored: saved.content as StoredBlock[], nodes: nodes.map(withOriginalImages) };
}

function withOriginalImages(node: PageNode): PageNode {
  const changed = structuredClone(node);
  const visit = (current: PageNode) => {
    if (current.type === 'image' && current.image) current.image.src = payload.sourceOf(current.image.src);
    childrenOf(current).forEach(visit);
  };
  visit(changed);
  return changed;
}

function withBlockIds(page: Page): PageNode[] {
  const nodes = structuredClone(page.nodes);
  const visit = (node: PageNode) => {
    node.id = blockId(page, node.id);
    childrenOf(node).forEach(visit);
  };
  nodes.forEach(visit);
  return nodes;
}

function pageWith(...nodes: PageNode[]): Page {
  const breakpoints = { tabletMax: 1024, mobileMax: 767 };
  return { site: 'test', slug: 'fixture', path: '/test/fixture/', title: 'Fixture', breakpoints, nodes };
}

function textNode(html: string): PageNode {
  return { id: 'a', type: 'text', tag: 'div', html, styles: { root: { base: { 'font-weight': 'var(--weight)' } } } };
}

function htmlOf(node: PageNode | undefined): string {
  return node && 'html' in node ? node.html : '';
}

test.each(listPages().map((page) => ({ name: page.path, page })))('$name survives three saves', async ({ page }) => {
  expect((await throughPayload(page)).nodes).toEqual(withBlockIds(page));
});

test('a text with links, line breaks, lists and centered text survives three saves', async () => {
  const { stored, nodes } = await throughPayload(formattedText);
  expect(stored.map((block) => ('richText' in block && block.richText ? 'text editor' : 'field'))).toEqual([
    'field',
    'text editor',
    'field',
  ]);
  for (const [index, node] of formattedText.nodes.entries()) {
    expect(looksTheSame(htmlOf(nodes[index]), htmlOf(node)), htmlOf(nodes[index])).toBe(true);
  }
});

const ADDRESSES = [
  ...['#', '#a.b', '/new/caf%C3%A9/', '/files/My%20Menu.pdf', '/a,b/(c)/~d/@e/', "/it's/", '/?q=a+b&c=d', '?q=a+b'],
  ...[
    'https://example.com/a,b(c)?x=%20',
    'http://localhost/',
    'menu.pdf',
    'tel:+1 555 0100',
    'mailto:editor@example.com',
  ],
  'mailto:editor@example.com?subject=Two words',
];

test.each(ADDRESSES)('the address %s is the same after three saves', async (href) => {
  const link = { href, isGeneratedPage: false, newTab: false, nofollow: false };
  const html = `<p><a href="${href.replaceAll('&', '&amp;')}">Go</a></p>`;
  const button: PageNode = { id: 'b', type: 'button', html: 'Go', link, styles: {} };
  const { stored, nodes } = await throughPayload(pageWith(textNode(html), button));
  expect(stored[0]).toHaveProperty('richText.root.children.0.children.0.fields.url', href);
  expect(nodes).toEqual(withBlockIds(pageWith(textNode(html), button)));
});

test.each([
  ...[
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    'java\nscript:alert(1)',
    ' javascript:alert(1)',
    'data:text/html,x',
  ],
  ...['vbscript:x', '//example.com', '/\\example.com', 'www.example.com'],
])('the address %j is refused', async (href) => {
  expect(checkAddress(href)).not.toBe(true);
  const link = { type: 'link', version: 3, fields: { linkType: 'custom', url: href, newTab: false }, children: [] };
  const richText = {
    root: { type: 'root', version: 1, children: [{ type: 'paragraph', version: 1, children: [link] }] },
  };
  const { title, slug, site, breakpoints } = pageWith();
  for (const block of [{ richText }, { link: { href } }]) {
    const content = [{ blockType: 'text', ...block }] as unknown as PageData['content'];
    await expect(payload.savePage({ title, slug, site, breakpoints, content })).rejects.toThrow('invalid');
  }
});

describe('text from a WordPress editor', () => {
  const editable: [name: string, html: string, shown?: string][] = [
    ['a paragraph in a quote', '<blockquote><p>Best rye in town</p></blockquote>'],
    ['code', '<p><code>x</code></p>'],
    ['subscript', '<p>H<sub>2</sub>O</p>'],
    ['superscript', '<p>5<sup>th</sup></p>'],
    ['a paragraph', '<p>Hello</p>'],
    ['text without a paragraph', 'Hello'],
    [
      'text without a paragraph, with a line break',
      'One<br />\nTwo <strong>three</strong>',
      'One<br />Two <strong>three</strong>',
    ],
    ['new lines between paragraphs', '<p>One</p>\n<p>Two</p>\n', '<p>One</p><p>Two</p>'],
    ['a line break', '<p>One<br />Two</p>'],
    ['a line break and a new line', '<p>One<br />\nTwo</p>', '<p>One<br />Two</p>'],
    ['bold', '<p>A <strong>bold</strong> word</p>'],
    ['bold as <b>', '<p>A <b>bold</b> word</p>', '<p>A <strong>bold</strong> word</p>'],
    [
      'bold as a style',
      '<p>A <span style="font-weight:bold">bold</span> word</p>',
      '<p>A <strong>bold</strong> word</p>',
    ],
    ['italic', '<p>An <em>italic</em> word</p>'],
    ['italic as <i>', '<p>An <i>italic</i> word</p>', '<p>An <em>italic</em> word</p>'],
    ['bold in italic', '<p><em><strong>Both</strong></em></p>'],
    [
      'italic in bold',
      '<p><strong><em>Both</em></strong> and <strong>bold <em>both</em></strong></p>',
      '<p><em><strong>Both</strong></em> and <strong>bold </strong><em><strong>both</strong></em></p>',
    ],
    ['underline', '<p><u>Line</u></p>', '<p><span style="text-decoration:underline">Line</span></p>'],
    ['underline as a style', '<p><span style="text-decoration:underline">Line</span></p>'],
    [
      'strikethrough',
      '<p><s>Old</s> and <del>old</del></p>',
      '<p><span style="text-decoration:line-through">Old</span> and <span style="text-decoration:line-through">old</span></p>',
    ],
    ['strikethrough as a style', '<p><span style="text-decoration:line-through">Old</span></p>'],
    ['a link', '<p><a href="/new/our-menu/">Menu</a></p>'],
    [
      'a link in bold',
      '<p><strong>See <a href="/x/">the menu</a></strong></p>',
      '<p><strong>See </strong><a href="/x/"><strong>the menu</strong></a></p>',
    ],
    ['bold in a link', '<p><a href="/x/">The <strong>menu</strong></a></p>'],
    [
      'a link in a new tab',
      '<p><a target="_blank" rel="noopener" href="https://example.com/">Go</a></p>',
      '<p><a rel="noopener noreferrer" target="_blank" href="https://example.com/">Go</a></p>',
    ],
    ['a plain span', '<p><span>Hello</span> there</p>', '<p>Hello there</p>'],
    ['weight 400', '<p><span style="font-weight:400">Hello</span> there</p>', '<p>Hello there</p>'],
    ['a list', '<ul>\n<li>One</li>\n<li>Two</li>\n</ul>', '<ul><li>One</li><li>Two</li></ul>'],
    ['a numbered list', '<ol><li>One</li><li>Two</li></ol>'],
    ['a nested list', '<ul><li>One<ul><li>Two</li></ul></li><li>Three</li></ul>'],
    ['a heading', '<h3>Hours</h3><p>Nine to five</p>'],
    ['a quote', '<blockquote>Best rye in town</blockquote>'],
    ['centered text', '<p style="text-align:center">Middle</p>'],
    ['a non-breaking space', '<p>One\u00a0two</p>\n<p>\u00a0</p>', '<p>One\u00a0two</p><p>\u00a0</p>'],
  ];

  test.each(editable)('%s goes into the text editor', async (_, html, shown = html) => {
    const { stored, nodes } = await throughPayload(pageWith(textNode(html)));
    expect(stored).toEqual([expect.objectContaining({ richText: expect.anything() })]);
    expect(htmlOf(nodes[0])).toBe(shown);
  });

  const keptAsHtml: [name: string, html: string][] = [
    ['colored text', '<p><span style="color:#ff0000">Red</span></p>'],
    ['larger text', '<p><span style="font-size:24px">Large</span></p>'],
    ['weight 400 in a heading', '<h3><span style="font-weight:400">Hours</span></h3>'],
    ['weight 400 in bold', '<p><strong>One <span style="font-weight:400">two</span></strong></p>'],
    ['weight 300', '<p><span style="font-weight:300">Light</span></p>'],
    ['a link in underline', '<p><u><a href="/x/">Go</a></u></p>'],
    ['a class', '<p class="intro">Hello</p>'],
    ['a place to link to', '<p><a id="hours"></a>Hours</p>'],
    ['a table', '<table><tbody><tr><td>One</td></tr></tbody></table>'],
    ['an image', '<p><img alt="A" src="/images/a.png" /></p>'],
    ['a line between paragraphs', '<p>One</p><hr /><p>Two</p>'],
    ['highlighted text', '<p><mark>New</mark></p>'],
    ['capitals as a style', '<p><span style="text-transform:uppercase">New</span></p>'],
    ['small text', '<p><small>Small</small></p>'],
    ['a list that starts at 3', '<ol start="3"><li>Three</li></ol>'],
    ['a nofollow link', '<p><a rel="nofollow" href="https://example.com/">Go</a></p>'],
    ['text next to a paragraph', 'One<p>Two</p>'],
  ];

  test.each(keptAsHtml)('%s stays HTML, because the text editor would change it', async (_, html) => {
    const { stored, nodes } = await throughPayload(pageWith(textNode(html)));
    expect(stored).toEqual([expect.objectContaining({ html })]);
    expect(htmlOf(nodes[0])).toBe(html);
  });

  test('the text editor knows every kind of formatting that is loaded into it', async () => {
    const { resolvedFeatureMap } = await editorConfig(payload.config);
    const formats = ['bold', 'italic', 'underline', 'strikethrough', 'subscript', 'superscript', 'inlineCode'];
    expect(formats.filter((format) => !resolvedFeatureMap.has(format))).toEqual([]);
  });

  test('weight 400 stays HTML when the text itself has another or an unknown weight', async () => {
    const html = '<p><span style="font-weight:400">Hello</span></p>';
    const roots = [
      {},
      { base: { 'font-weight': '300' } },
      { base: { 'font-weight': '400' }, mobile: { 'font-weight': '700' } },
    ];
    for (const root of roots) {
      const { stored } = await throughPayload(pageWith({ id: 'a', type: 'text', tag: 'div', html, styles: { root } }));
      expect(stored).toEqual([expect.objectContaining({ html })]);
    }
  });
});

test('one image used twice keeps both alt texts, and a new image does not inherit the old one', async () => {
  const [first, second] = ['counter', 'loaf'].map((name) => ({
    src: `/images/new/wpn-sample-${name}-1024x683.png`,
    width: 1024,
    height: 683,
  }));
  if (!first || !second) throw new Error('No images');
  const image = (id: string, alt: string): PageNode => ({ id, type: 'image', image: first, alt, styles: {} });
  const page = pageWith(image('a', 'The counter'), image('b', 'Our shop'), image('c', ''));
  expect((await throughPayload(page)).nodes).toEqual(withBlockIds(page));

  await payload.uploadImagesOf([{ id: 'd', type: 'image', image: second, alt: '', styles: {} }]);
  const saved = await payload.savePage(await convert(page));
  const [a, b, c] = saved.content as Extract<StoredBlock, { blockType: 'image' }>[];
  const newImage = payload.uploadOf(second.src);
  const content = [c, { ...b, image: newImage, alt: 'A loaf' }, { ...a, image: newImage }] as PageData['content'];
  const changed = await payload.changePage(saved.id, { ...saved, content });
  expect(changed.content?.map((block) => 'alt' in block && block.alt)).toEqual(['', 'A loaf', '']);
});

test('Payload replaces the IDs of the blocks inside a copied section', async () => {
  const { content } = await convert(listPages().find(({ path }) => path === '/new/our-menu/') ?? pageWith());
  const ids = [...JSON.stringify(content).matchAll(/"id":"([^"]*)","blockName"/g)].map(([, id = '']) => id);
  expect(ids.length).toBeGreaterThan(10);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.filter((id) => !isValidObjectIdHex(id))).toEqual([]);
});

test('markup in a heading, button, caption or list item is kept', async () => {
  const nodes: PageNode[] = [
    { id: 'a', type: 'heading', tag: 'h2', html: 'Fresh<br />bread &amp; <em>buns</em>', styles: {} },
    { id: 'b', type: 'button', html: 'Order <strong>now</strong>', styles: {} },
    { id: 'c', type: 'image', image: null, alt: '', caption: 'At <em>opening</em> time', styles: {} },
    { id: 'd', type: 'icon-list', items: [{ icon: null, html: 'Rye &lt;3' }], styles: {} },
    { id: 'e', type: 'divider', styles: { line: { base: { 'border-top': '1px solid' } } }, hiddenOn: ['mobile'] },
    { id: 'f', type: 'unconverted', source: 'map', html: '<p class="x">Map</p>', children: [], styles: {} },
  ];
  expect((await throughPayload(pageWith(...nodes))).nodes).toEqual(withBlockIds(pageWith(...nodes)));
});

describe('a page that Payload cannot hold is refused, not cut off', () => {
  const section = (id: string, ...children: PageNode[]): PageNode => ({
    id,
    type: 'container',
    tag: 'div',
    styles: {},
    children,
  });
  const tabs = (id: string, ...children: PageNode[]): PageNode => ({
    id,
    type: 'tabs',
    styles: {},
    items: [{ label: 'One', children }],
  });
  const oldPart = (id: string, ...children: PageNode[]): PageNode => ({
    id,
    type: 'unconverted',
    source: 'x',
    html: '<p>Old</p>',
    styles: {},
    children,
  });
  const nest = (levels: number, inside: PageNode): PageNode =>
    levels === 0 ? inside : section(`${inside.id}-${levels}`, nest(levels - 1, inside));

  test('twelve levels of sections, with tabs that hold twelve more, are kept', async () => {
    const page = pageWith(nest(12, tabs('tabs', nest(12, textNode('<p>Deep</p>')), oldPart('old'))));
    expect((await throughPayload(page)).nodes).toEqual(withBlockIds(page));
  });

  test.each([
    ['thirteen levels', nest(13, textNode('<p>Deep</p>')), 'more than 12 levels'],
    ['thirteen levels in a tab', tabs('t', nest(13, textNode('<p>Deep</p>'))), 'more than 12 levels'],
    ['tabs inside tabs', tabs('t', section('s', tabs('u'))), 'tabs inside tabs'],
    ['content of an old part inside tabs', tabs('t', oldPart('o', textNode('<p>In</p>'))), 'unconverted part'],
  ])('%s', async (_, node, message) => {
    await expect(convert(pageWith(node))).rejects.toThrow(message);
  });
});

test('new, empty blocks show nothing and break nothing', () => {
  const types = ['section-1', 'heading', 'text', 'image', 'button', 'divider', 'icon-list', 'tabs', 'unconverted'];
  expect(show(types.map((blockType) => ({ blockType })))).toContain('<main>');
});

test('an address or HTML typed by an editor cannot run a script', () => {
  const html = show([
    { id: 'a', blockType: 'text', html: '<p onclick="x()">Hi<script>x()</script></p>' },
    { id: 'b', blockType: 'heading', html: '<img src=x onerror=x()>Title' },
    { id: 'c}</style><script>', blockType: 'heading', text: '<script>x()</script>' },
  ]);
  expect(html).not.toMatch(/<script|onclick|onerror/);
});

test('pressing Enter in a one-paragraph text gives a line break', () => {
  const paragraph = (text: string) => ({
    type: 'paragraph',
    version: 1,
    children: [{ type: 'text', version: 1, text, format: 0 }],
  });
  const richText = { root: { type: 'root', version: 1, children: [paragraph('One'), paragraph('Two')] } };
  const html = show([{ id: 'a', blockType: 'text', look: { tag: 'p' }, richText }]);
  expect(html).toMatch(/<p [^>]*>One<br \/>Two<\/p>/);
});
