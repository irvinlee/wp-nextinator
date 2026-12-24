import { expect, test } from 'vitest';
import { pageCss } from '../src/components/page-css';
import { convertFixture, newerElement, olderWidget } from './fixtures.ts';

const global = (...keys: string[]) => ({
  __globals__: Object.fromEntries(keys.map((key) => [key, 'globals/colors?id=primary'])),
});

test('a value saved as a reference becomes a variable, never a fixed color', () => {
  const reference = { $$type: 'global-color-variable', value: 'e-gv-2' };
  const { page, details } = convertFixture(
    {
      id: 'box',
      elType: 'container',
      settings: { background_background: 'classic', ...global('background_color') },
      elements: [],
    },
    olderWidget('heading', { title: 'Hi', ...global('title_color') }),
    olderWidget('text-editor', { editor: '<p>Hi</p>', ...global('text_color') }),
    olderWidget('button', { text: 'Hi', ...global('button_text_color', 'background_color', 'hover_color') }),
    olderWidget('icon-list', { icon_list: [{ text: 'Hi' }], ...global('icon_color', 'text_color') }),
    olderWidget('divider', global('color')),
    olderWidget('tabs', {
      tabs: [{ tab_title: 'Hi', tab_content: 'Hi' }],
      ...global('tab_color', 'tab_active_color', 'content_color'),
    }),
    newerElement('e-heading', { title: { $$type: 'escaped-html', value: 'Hi' } }, [
      {
        meta: { breakpoint: 'desktop', state: null },
        props: { color: reference, background: { $$type: 'background', value: { color: reference } } },
      },
    ]),
  );
  const css = pageCss(page.nodes, page.breakpoints);
  expect(css.match(/var\(--color-primary\)/g)).toHaveLength(12);
  expect(css.match(/var\(--variable-color-primary\)/g)).toHaveLength(2);
  expect(css).not.toContain('#112233');
  expect(details).toEqual([]);
});

test('names of colors and Elementor 4 variables can not clash', () => {
  const { themeCss } = convertFixture().site;
  expect(themeCss).toContain('--color-primary: #112233;');
  expect(themeCss).toContain('--variable-color-primary: #112233;');
});
