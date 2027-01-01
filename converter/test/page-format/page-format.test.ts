import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import {
  allElements,
  checkDesign,
  checkPageContent,
  cssProblem,
  type Design,
  PARTS,
  type PageElement,
} from '../../src/page-format/index.ts';
import { design, samples } from './samples.ts';

const heading = (changes: object): PageElement =>
  ({ id: 'a', type: 'heading', tag: 'h2', html: 'Bread', parts: {}, ...changes }) as PageElement;

const problemsIn = (...elements: PageElement[]) => checkPageContent({ item: 'wp:page/1', pages: [elements] }, design);

describe('the samples', () => {
  test('have a correct design', () => {
    expect(checkDesign(design)).toEqual([]);
  });

  test.each(Object.entries(samples))('are correct: %s', (_, content) => {
    expect(checkPageContent(content, design)).toEqual([]);
  });

  test('use every kind of element', () => {
    const used = Object.values(samples).flatMap(({ pages }) => pages.flatMap((page) => [...allElements(page)]));
    expect(new Set(used.map(({ type }) => type))).toEqual(new Set(Object.keys(PARTS)));
  });
});

describe('the README', () => {
  const readme = readFileSync(new URL('../../src/page-format/README.md', import.meta.url), 'utf8');
  const table = readme.slice(readme.indexOf('## What becomes what'));
  const rows = table.split('\n').filter((line) => line.startsWith('| `'));
  const names = (cell: string | undefined) => [...(cell ?? '').matchAll(/`([^`]+)`/g)].map(([, name]) => name);

  test('has a row for every kind of element', () => {
    expect(rows.flatMap((row) => names(row.split('|')[1])).sort()).toEqual(Object.keys(PARTS).sort());
  });

  test('says what everything on the test sites becomes', () => {
    const documented = new Set(rows.flatMap((row) => names(row.split('|').slice(2).join('|'))));
    const content = new URL('../../../dev/test-sites/scripts/content/', import.meta.url);
    const php = readdirSync(content, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.php'))
      .map((file) => readFileSync(new URL(file, content), 'utf8'))
      .join('\n');
    const used = [
      ...[...php.matchAll(/\b(?:c_widget|a_element|a_layout)\( '([\w-]+)'/g)].map(([, name]) => name),
      ...[...php.matchAll(/<!-- wp:([\w-]+)/g)].map(([, name]) => `core/${name}`),
    ];
    expect(used.length).toBeGreaterThan(100);
    expect([...new Set(used)].filter((name) => !documented.has(name))).toEqual([]);
  });
});

describe('the check of a page', () => {
  test.each([
    ['an ID used twice', heading({}), 'pages[0][1].id is used twice: a'],
    ['an ID with other characters', heading({ id: 'a"b' }), 'pages[0][1].id can only have'],
    ['a class that is not shared', heading({ id: 'b', parts: { root: { classes: ['x'] } } }), 'names a class'],
    ['an unknown screen', heading({ id: 'b', parts: { root: { style: [{ screen: 'tv', css: {} }] } } }), 'screen: tv'],
    ['a script as a link', heading({ id: 'b', link: { href: 'javascript:alert(1)' } }), 'pages[0][1].link.href has'],
    ['a link without its start', heading({ id: 'b', link: { href: 'www.example.com' } }), 'pages[0][1].link.href has'],
    ['a link to another site that looks local', heading({ id: 'b', link: { href: '//example.com' } }), 'href has'],
    ['an invalid HTML ID', heading({ id: 'b', htmlId: 'my id' }), 'pages[0][1].htmlId isn'],
  ])('finds %s', (_, element, message) => {
    const problems = problemsIn(heading({}), element).map(({ field, message }) => `${field} ${message}`);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain(message);
  });

  test('looks inside tabs', () => {
    const tabs = { id: 'tabs', type: 'tabs', openItem: 0, isVertical: false, parts: {} };
    const broken = heading({ link: { href: 'wp:page/0' } });
    const problems = problemsIn({
      ...tabs,
      accordionOn: ['tv'],
      items: [{ label: 'A', children: [broken] }],
    } as PageElement);
    expect(problems.map(({ field }) => field)).toEqual([
      'pages[0][0].accordionOn',
      'pages[0][0].items[0].children[0].link.href',
    ]);
  });
});

describe('the check of a style', () => {
  test.each([
    ['color', '#7A3E1D'],
    ['width', 'calc(100% - var(--wordpress-space))'],
    ['font-family', '"Playfair Display", serif'],
    ['content', '"(:"'],
    ['background-image', 'url( "https://example.com/a.png?x=(1)" )'],
    ['-webkit-text-stroke', '2px red'],
    ['grid-template-columns', '[full-start] 1fr [full-end]'],
  ])('accepts %s: %s', (property, value) => {
    expect(cssProblem(property, value, design)).toBeUndefined();
  });

  test.each([
    ['color', ''],
    ['color', 'red; position: fixed'],
    ['color', 'red}body{display:none'],
    ['color', 'red</style><script>'],
    ['color', 'red /* '],
    ['color', 'r\\65 d'],
    ['color', '"red'],
    ['color', 'rgb(1, 2, 3'],
    ['color', 'rgb(1]'],
    ['color', 'var(--unknown)'],
    ['background', 'url(javascript:alert(1))'],
    ['background', 'url(data:text/html,x)'],
    ['background', 'url("//example.com/a.png")'],
    ['background', 'url(wp:page/3)'],
    ['background', 'image-set("https://example.com/a.png" 1x)'],
    ['background', '-webkit-image-set("https://example.com/a.png" 1x)'],
    ['width', 'expression(alert(1))'],
    ['--elementor-accent', 'red'],
    ['color:red;x', 'red'],
  ])('refuses %s: %s', (property, value) => {
    expect(cssProblem(property, value, design)).toBeDefined();
  });
});

describe('the check of a design', () => {
  test('finds names used twice, unusable screens and unsafe values', () => {
    const broken: Design = {
      screens: [{ name: 'all' }, { name: 'none', min: 800, max: 700 }],
      variables: [
        { name: 'a', label: 'A', kind: 'color', value: 'red;' },
        { name: 'a', label: 'A', kind: 'color', value: 'red' },
      ],
      classes: [{ name: 'Card', label: 'Card', style: [{ screen: 'tv', css: {} }] }],
      defaults: { link: { classes: ['missing'] } },
    };
    expect(checkDesign(broken).map(({ field }) => field)).toEqual([
      'variables[1].name',
      'classes[0].name',
      'screens[0]',
      'screens[1]',
      'variables[0].value',
      'classes[0].style[0].screen',
      'defaults.link.classes',
    ]);
  });
});
