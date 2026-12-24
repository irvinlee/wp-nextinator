import { expect, test } from 'vitest';
import { pageCss } from '../src/components/page-css';
import { isNewerFormat } from '../src/convert/convert.ts';
import { convertFixture, newerElement, olderWidget, styleOf } from './fixtures.ts';

const px = (size: number) => ({ $$type: 'size', value: { size, unit: 'px' } });
const string = (value: string) => ({ $$type: 'string', value });
const variant = (breakpoint: string, props: object, state: string | null = null) => ({
  meta: { breakpoint, state },
  props,
  custom_css: null,
});

test('keeps tablet and mobile styles', () => {
  const heading = newerElement('e-heading', { title: { $$type: 'escaped-html', value: 'Hi' } }, [
    variant('desktop', { 'font-size': px(48), 'text-align': string('start') }),
    variant('mobile', { 'font-size': px(30), 'text-align': string('center') }),
  ]);
  const box = newerElement(
    'e-flexbox',
    {},
    [
      variant('desktop', { padding: px(60), 'flex-direction': string('row') }),
      variant('tablet', { padding: px(30) }),
      variant('mobile', { padding: px(12), 'flex-direction': string('column') }),
    ],
    [heading],
  );
  const { page, nodes, details } = convertFixture(box);
  const [root] = nodes;
  expect(styleOf(root).base).toMatchObject({ padding: '60px', 'flex-direction': 'row' });
  expect(styleOf(root).tablet).toEqual({ padding: '30px' });
  expect(styleOf(root).mobile).toEqual({ padding: '12px', 'flex-direction': 'column' });
  const child = root?.type === 'container' ? root.children[0] : undefined;
  expect(styleOf(child).mobile).toEqual({ 'font-size': '30px', 'text-align': 'center' });
  expect(details).toEqual([]);
  expect(pageCss(page.nodes, page.breakpoints)).toMatch(
    /@media \(max-width:699px\)\{\.n-new\d+\{padding:12px;flex-direction:column\}/,
  );
});

test('the format is found for each element, not for each page', () => {
  const older = olderWidget('heading', { title: 'Old', header_size: 'h1' });
  const newer = newerElement('e-paragraph', { paragraph: { $$type: 'escaped-html', value: 'New' } });
  expect(isNewerFormat(older)).toBe(false);
  expect(isNewerFormat(newer)).toBe(true);
  expect(isNewerFormat({ settings: { tag: string('h1') } })).toBe(true);

  const { site } = convertFixture({ id: 'mixed', elType: 'container', settings: [], elements: [older, newer] });
  expect(site.widgets.map(({ type, format }) => `${type} ${format}`).sort()).toEqual([
    'container older',
    'e-paragraph newer',
    'heading older',
  ]);
});

test('variables, sides and hover styles', () => {
  const variable = { $$type: 'global-color-variable', value: 'e-gv-1' };
  const { nodes, details } = convertFixture(
    newerElement('e-button', { text: { $$type: 'escaped-html', value: 'Go' } }, [
      variant('desktop', {
        color: variable,
        margin: { $$type: 'dimensions', value: { 'block-start': px(8), 'inline-end': null } },
        gap: { $$type: 'layout-direction', value: { row: px(4), column: px(6) } },
      }),
      variant('desktop', { background: { $$type: 'background', value: { color: variable } } }, 'hover'),
    ]),
  );
  const button = styleOf(nodes[0], 'button');
  expect(button.base).toMatchObject({
    color: 'var(--variable-brand)',
    'margin-block-start': '8px',
    'row-gap': '4px',
    'column-gap': '6px',
  });
  expect(button.hover).toEqual({ 'background-color': 'var(--variable-brand)' });
  expect(details).toEqual([]);
});

test('lists styles it does not understand', () => {
  const { details } = convertFixture(
    newerElement('e-paragraph', { paragraph: { $$type: 'escaped-html', value: 'Hi' } }, [
      variant('desktop', {
        'box-shadow': { $$type: 'box-shadow', value: [] },
        color: { $$type: 'global-color-variable', value: 'gone' },
      }),
      variant('laptop', { color: { $$type: 'color', value: '#123456' } }),
      { ...variant('desktop', {}), custom_css: { raw: 'Y29sb3I6cmVk' } },
    ]),
  );
  expect(details).toHaveLength(4);
  expect(details.join()).toMatch(/box-shadow.*gone.*laptop.*Custom CSS/);
});

test('a flex value is listed when part of it is unreadable, and filled in when part of it is missing', () => {
  const flex = (value: object) => variant('desktop', { flex: { $$type: 'flex', value } });
  const text = { paragraph: { $$type: 'escaped-html', value: 'Hi' } };
  const grow = { $$type: 'number', value: 2 };
  const { nodes, details } = convertFixture(
    newerElement('e-paragraph', text, [flex({ flexGrow: grow, flexBasis: null })]),
    newerElement('e-paragraph', text, [flex({ flexGrow: grow, flexBasis: { $$type: 'mystery', value: 1 } })]),
  );
  expect(styleOf(nodes[0]).base).toMatchObject({ flex: '2 1 auto' });
  expect(styleOf(nodes[1]).base).not.toHaveProperty('flex');
  expect(details).toHaveLength(1);
  expect(details[0]).toMatch(/Style `flex` = .*mystery/);
});
