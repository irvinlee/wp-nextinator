import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { SavedPage } from '../src/components/saved-page';
import { savedElementIds } from '../src/convert/convert.ts';
import { cleanHtml, createQuoteCurler } from '../src/convert/html.ts';
import { generatedFiles } from '../src/convert/output.ts';
import { convertFixture, newerElement, olderWidget } from './fixtures.ts';

test('an unknown widget is kept as HTML and listed with its page', () => {
  const widget = olderWidget('testimonial', {
    testimonial_content: '<p>Best <em>rye</em> in town.</p><script>alert(1)</script>',
    testimonial_name: 'Robin',
    testimonial_alignment: 'center',
    testimonial_image: { id: 5, url: 'http://wordpress.example/wp-content/uploads/bread.png' },
    link: { url: 'https://example.com/review' },
    selected_icon: { value: 'fas fa-truck', library: 'fa-solid' },
    old_mark: 'fa fa-truck',
    note: 'far from the city',
  });
  const { site, page } = convertFixture(widget);
  const html = renderToStaticMarkup(<SavedPage page={page} />);
  expect(html).toContain('<p>Best <em>rye</em> in town.</p>');
  expect(html).toContain('<p>Robin</p>');
  expect(html).toContain('src="/images/test/bread.png"');
  expect(html).toContain('href="https://example.com/review"');
  expect(html).not.toMatch(/script|center<|fa-truck|wordpress\.example/);

  const list = generatedFiles([site])['not-converted.md'];
  expect(list).toContain(`**test / fixture**, element \`${widget.id}\`: \`testimonial\` with settings`);
  expect(list).toContain('fas fa-truck');
  expect(list).toContain('| testimonial | older | 1 | Kept as HTML |');
});

test('an unknown element keeps the elements inside it', () => {
  const inside = olderWidget('heading', { title: 'Inside' });
  const grid = { ...newerElement('e-grid', {}, [], [inside]), elType: 'e-grid' };
  const { page } = convertFixture(grid);
  expect(savedElementIds([grid])).toContain(inside.id);
  expect(renderToStaticMarkup(<SavedPage page={page} />)).toContain('Inside');
});

test('scripts are removed from HTML and reported', () => {
  const { page, details } = convertFixture(
    olderWidget('text-editor', {
      editor:
        '<p onclick="steal()" style="color: red; position: fixed">Hi</p><script>steal()</script><iframe src="https://example.com"></iframe><a href="javascript:steal()">x</a><svg onload="steal()"></svg>',
    }),
    olderWidget('button', { text: 'Buy', link: { url: 'javascript:steal()' } }),
  );
  const html = renderToStaticMarkup(<SavedPage page={page} />);
  expect(html).toContain('<p style="color:red">Hi</p>');
  expect(html).not.toMatch(/steal|script|iframe|svg|javascript/);
  expect(details.join('\n')).toMatch(/onclick on <p>[\s\S]*position: fixed[\s\S]*<script>[\s\S]*<iframe>/);
  expect(details.filter((detail) => detail.startsWith('link'))).toHaveLength(2);
});

test('an element ID that could leave its CSS rule or HTML attribute is rejected', () => {
  expect(() => convertFixture({ id: '../x', elType: 'container', settings: [], elements: [] })).toThrow('not valid');
});

test('quotes are curled the way WordPress shows them', () => {
  const curl = (text: string) => createQuoteCurler().curl(text);
  expect(curl("When it's gone, two days' notice")).toBe('When it\u2019s gone, two days\u2019 notice');
  expect(curl('"Yes," he said \'ok\'...')).toBe('\u201cYes,\u201d he said \u2018ok\u2019\u2026');
  const options = {
    curlQuotes: true,
    resolveLink: () => undefined,
    resolveImage: () => undefined,
    onRemoved: () => {},
  };
  expect(cleanHtml('<p>End.</p><p>"<em>Hi</em>"</p>', options)).toBe('<p>End.</p><p>\u201c<em>Hi</em>\u201d</p>');
});

test('shortcodes are listed', () => {
  const editor = '<p>Write to us: [contact-form id="7"]. We sat [[here]] in [2019].</p>';
  const { details } = convertFixture(
    olderWidget('text-editor', { editor }),
    olderWidget('heading', { title: 'Open [hours]' }),
    olderWidget('tabs', { tabs: [{ tab_title: 'Map [city]', tab_content: '[map]Lane[/map]' }] }),
  );
  expect(details).toEqual(
    ['[contact-form id="7"]', '[hours]', '[map]', '[city]'].map((shortcode) => `shortcode: \`${shortcode}\``),
  );
});
