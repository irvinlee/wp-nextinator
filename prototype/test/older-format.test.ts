import { expect, test } from 'vitest';
import { pageCss } from '../src/components/page-css';
import { convertFixture, olderWidget, styleOf } from './fixtures.ts';

test('keeps tablet and mobile settings', () => {
  const { page, nodes, details } = convertFixture({
    id: 'box',
    elType: 'container',
    settings: {
      content_width: 'full',
      flex_direction: 'row',
      flex_direction_mobile: 'column-reverse',
      padding: { unit: 'px', top: '60', right: '40', bottom: '60', left: '40' },
      padding_tablet: { unit: 'px', top: '30', right: '30', bottom: '30', left: '30' },
      padding_mobile: { unit: 'px', top: '10', right: '0', bottom: '10', left: '5' },
    },
    elements: [
      olderWidget('heading', {
        title: 'Hello',
        align: 'left',
        align_mobile: 'center',
        typography_typography: 'custom',
        typography_font_size: { unit: 'px', size: 50 },
        typography_font_size_mobile: { unit: 'px', size: 28 },
      }),
      olderWidget('text-editor', {
        editor: '<p>Phones only</p>',
        hide_desktop: 'hidden-desktop',
        hide_tablet: 'hidden-tablet',
      }),
    ],
  });
  const [box] = nodes;
  expect(styleOf(box).base).toMatchObject({ 'flex-direction': 'row', 'padding-top': '60px' });
  expect(styleOf(box).tablet).toMatchObject({ 'padding-left': '30px' });
  expect(styleOf(box).mobile).toMatchObject({
    'flex-direction': 'column-reverse',
    'padding-top': '10px',
    'padding-right': '0',
  });

  const heading = box?.type === 'container' ? box.children[0] : undefined;
  expect(styleOf(heading).base).toMatchObject({ 'text-align': 'left', 'font-size': '50px' });
  expect(styleOf(heading).mobile).toEqual({ 'text-align': 'center', 'font-size': '28px' });
  expect(details).toEqual([]);

  const css = pageCss(page.nodes, page.breakpoints);
  expect(css).toMatch(/@media \(max-width:1099px\)\{[^@]*\.n-box\{padding-top:30px/);
  expect(css).toMatch(/@media \(max-width:699px\)\{[^@]*\.n-box\{[^}]*flex-direction:column-reverse/);
  expect(css).toMatch(/@media \(min-width:1100px\)\{\.n-old\d+\{display:none!important\}\}/);
  expect(css.indexOf('max-width:1099px')).toBeLessThan(css.indexOf('max-width:699px'));
});

test('spacing with an empty side is ignored, as in Elementor, and listed', () => {
  const partly = { unit: 'px', top: '10', right: '', bottom: '10', left: '' };
  const { nodes, details } = convertFixture(
    { id: 'box', elType: 'container', settings: { content_width: 'full', padding_mobile: partly }, elements: [] },
    { id: 'row', elType: 'section', settings: { margin: partly, padding: partly }, elements: [] },
  );
  expect(styleOf(nodes[0]).mobile).not.toHaveProperty('padding-top');
  expect(styleOf(nodes[1]).base).toMatchObject({ 'margin-top': '10px', 'margin-bottom': '10px' });
  expect(styleOf(nodes[1]).base).not.toHaveProperty('padding-top');
  expect(details).toEqual([
    `setting: \`padding_mobile\` = \`${JSON.stringify(partly)}\``,
    `setting: \`padding\` = \`${JSON.stringify(partly)}\``,
  ]);
});

test('backgrounds of sections, columns, containers and widgets', () => {
  const settings = (prefix: string) => ({
    [`${prefix}background_background`]: 'classic',
    [`${prefix}background_color`]: '#00ff00',
  });
  const { nodes } = convertFixture(
    {
      id: 'row',
      elType: 'section',
      settings: settings(''),
      elements: [{ id: 'side', elType: 'column', settings: settings(''), elements: [] }],
    },
    { id: 'box', elType: 'container', settings: settings(''), elements: [] },
    olderWidget('text-editor', { editor: '<p>Hi</p>', ...settings('_') }),
  );
  const [row, box, widget] = nodes;
  const column = row?.type === 'container' ? row.children[0] : undefined;
  for (const style of [styleOf(row), styleOf(column, 'inner'), styleOf(box), styleOf(widget)]) {
    expect(style.base).toMatchObject({ 'background-color': '#00ff00' });
  }
});

test('an unknown image size is listed', () => {
  const { details } = convertFixture(
    olderWidget('image', { image: { id: 5 }, image_size: 'theme-banner' }),
    olderWidget('image', { image: { id: 5 }, image_size: 'large' }),
  );
  expect(details).toEqual(['image: The size `theme-banner` is not in the data, so the full image is shown']);
});

test('columns keep their saved width and their mobile width', () => {
  const column = (id: string, settings: object) => ({ id, elType: 'column', settings, elements: [] });
  const { nodes } = convertFixture({
    id: 'row',
    elType: 'section',
    settings: { gap: 'wide', reverse_order_mobile: 'reverse-mobile' },
    elements: [
      column('a', { _column_size: 33, _inline_size: 40.5, _inline_size_mobile: 50 }),
      column('b', { _column_size: 66, _inline_size: null }),
    ],
  });
  const [row] = nodes;
  const [a, b] = row?.type === 'container' ? row.children : [];
  expect(styleOf(row, 'inner').mobile).toEqual({ 'flex-wrap': 'wrap-reverse' });
  expect(styleOf(a).base).toMatchObject({ width: '40.5%', '--column-padding': '20px' });
  expect(styleOf(a).mobile).toEqual({ width: '50%' });
  expect(styleOf(b).base).toMatchObject({ width: '66.6667%' });
  expect(styleOf(b).mobile).toEqual({ width: '100%' });
});

test('lists settings it does not understand and keeps the rest', () => {
  const { nodes, details } = convertFixture(
    olderWidget('heading', { title: 'Hi', title_color: '#abc', blend_mode: 'multiply', align_laptop: 'right' }),
  );
  expect(styleOf(nodes[0]).base).toMatchObject({ color: '#abc' });
  expect(details).toEqual(['setting: `blend_mode` = `multiply`', 'setting: `align_laptop` = `right`']);
});

test('accepts settings saved as an empty list, or missing', () => {
  const { nodes, details } = convertFixture(
    { id: 'box', elType: 'container', settings: [], elements: [] },
    olderWidget('divider', undefined),
  );
  expect(nodes.map((node) => node.type)).toEqual(['container', 'divider']);
  expect(details).toEqual([]);
});

test('values that are not plain CSS never reach the page', () => {
  const attack = 'red;}</style><script>alert(1)</script>';
  const { page, details } = convertFixture(
    olderWidget('heading', { title: 'Hi', title_color: attack, _margin: { unit: 'custom', top: attack } }),
  );
  expect(pageCss(page.nodes, page.breakpoints)).not.toContain('script');
  expect(details.filter((detail) => detail.startsWith('setting'))).toHaveLength(2);
});
