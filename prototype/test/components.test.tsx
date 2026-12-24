import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { SavedPage } from '../src/components/saved-page';
import { convertFixture, newerElement, olderWidget, savedByEditor } from './fixtures.ts';

const text = (value: string) => ({ $$type: 'escaped-html', value });
const link = (url: string) => ({ $$type: 'link', value: { destination: { $$type: 'url', value: url } } });

function render(...elements: unknown[]): string {
  const html = renderToStaticMarkup(<SavedPage page={convertFixture(...elements).page} />);
  return html.replace(/<style>.*?<\/style>/s, '').replace(/ (class|style)="[^"]*"/g, '');
}

test('both formats use the same markup for headings, buttons and links', () => {
  const older = render(olderWidget('heading', { title: 'Hi', header_size: 'h3', link: { url: '/fixture/' } }));
  const newer = render(
    newerElement('e-heading', { title: text('Hi'), tag: { $$type: 'string', value: 'h3' }, link: link('/fixture/') }),
  );
  expect(newer).toBe(older);
  expect(older).toMatch(/<h3><a href="\/test\/fixture\/?"><span>Hi<\/span><\/a><\/h3>/);

  expect(
    render(olderWidget('button', { text: 'Go', link: { url: 'https://example.com/', is_external: 'on' } })),
  ).toContain('<a href="https://example.com/" target="_blank" rel="noopener"><span>Go</span></a>');
});

test('images have their size, alt text and caption', () => {
  const html = render(olderWidget('image', { image: { id: 5 }, caption_source: 'custom', caption: 'Fresh' }));
  expect(html).toContain('alt="Bread"');
  expect(html).toContain('width="600" height="400"');
  expect(html).toContain('<figcaption>Fresh</figcaption>');
});

test('a missing image is reported and leaves no broken image', () => {
  const missing = olderWidget('image', { image: { id: 99, url: 'http://wordpress.example/gone.png' } });
  expect(render(missing)).toBe('<main></main>');
  expect(convertFixture(missing).details).toEqual(['image: `{"id":99}`']);
});

test('icon lists and dividers', () => {
  const html = render(
    olderWidget('icon-list', {
      icon_list: [
        { text: 'Rye', selected_icon: { value: 'fas fa-check' } },
        { text: 'Oat', selected_icon: { value: 'fas fa-ghost' } },
      ],
    }),
    olderWidget('divider', {}),
    newerElement('e-divider', {}),
  );
  expect(html.match(/<li>/g)).toHaveLength(2);
  expect(html.match(/<svg/g)).toHaveLength(1);
  expect(html.match(/<hr\/>/g)).toHaveLength(2);
});

test('both kinds of tabs put every panel in the HTML and show the first', () => {
  const classic = olderWidget('tabs', {
    tabs: [
      { tab_title: 'One', tab_content: '<p>First</p>' },
      { tab_title: 'Two', tab_content: '<p>Second</p>' },
    ],
  });
  const panel = (id: string, title: string) => ({
    id,
    elType: 'container',
    settings: [],
    elements: [olderWidget('heading', { title })],
  });
  const nested = olderWidget(
    'nested-tabs',
    { tabs: [{ tab_title: 'One' }, { tab_title: 'Two' }] },
    { elements: [panel('p1', 'First'), panel('p2', 'Second')] },
  );
  for (const tabs of [classic, nested]) {
    const html = render(tabs);
    expect(html.match(/role="tab"/g)).toHaveLength(2);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(html.match(/ hidden=""/g)).toHaveLength(1);
    expect(html).toMatch(/First[\s\S]*Second/);
    expect(html).toContain(`aria-controls="panel-${tabs.id}-1"`);
  }
});

test('widgets that someone emptied show nothing, as in Elementor', () => {
  const emptied = [
    olderWidget('heading', { title: '' }),
    olderWidget('text-editor', { editor: '' }),
    olderWidget('button', { text: '' }),
  ];
  expect(render(...emptied)).toBe('<main></main>');
});

test('settings the editor leaves out get the value Elementor shows', () => {
  const { page, details } = convertFixture(...savedByEditor);
  const html = renderToStaticMarkup(<SavedPage page={page} />);

  expect(html.match(/<svg/g)).toHaveLength(2);
  expect(html).toContain('Rye');
  expect(html).toMatch(/<h2[^>]*>Add Your Heading Text Here<\/h2>/);
  expect(html).toMatch(/<p>Lorem ipsum dolor sit amet, .*<\/p>/);
  expect(html).toMatch(/<a[^>]* href="#"[^>]*><span>Click here<\/span><\/a>/);
  expect(html).toMatch(/Mornings[\s\S]*Tab Title[\s\S]*Tab Content[\s\S]*By nine[\s\S]*Tab #1[\s\S]*Tab #2/);
  expect(html).toMatch(/<h2[^>]*>This is a title<\/h2>/);
  expect(html).toMatch(/<p[^>]*>Type your paragraph here<\/p>/);

  expect(details.filter((detail) => detail.startsWith('default')).map((detail) => detail.split('`')[1])).toEqual([
    ...['title', 'editor', 'text', 'tab_content', 'tab_title', 'tabs'],
    ...['title', 'paragraph', 'text'],
  ]);
  expect(details.filter((detail) => detail.startsWith('image'))).toHaveLength(2);
});

test('an Elementor 4 element that someone emptied is listed', () => {
  const { details } = convertFixture(newerElement('e-button', { text: { $$type: 'escaped-html', value: '' } }));
  expect(details).toEqual(['setting: `text` = `{"$$type":"escaped-html","value":""}`']);
});

test('Elementor 4 images keep their link and alt text', () => {
  const image = {
    $$type: 'image',
    value: { src: { $$type: 'image-src', value: { id: { $$type: 'image-attachment-id', value: 5 } } } },
  };
  const html = render(newerElement('e-image', { image, link: link('https://example.com/bread') }));
  expect(html).toMatch(/<a href="https:\/\/example.com\/bread"><img alt="Bread"/);
});
