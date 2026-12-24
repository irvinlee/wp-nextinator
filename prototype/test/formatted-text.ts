import type { Page } from '../src/page-format.ts';

/** Made up. No converted page has text with this much formatting. */
export const formattedText: Page = {
  site: 'new',
  slug: 'formatted-text',
  path: '/test/formatted-text/',
  title: 'Formatted text',
  breakpoints: { tabletMax: 1024, mobileMax: 767 },
  nodes: [
    { id: 'title', type: 'heading', tag: 'h2', html: 'Visitors', styles: {} },
    {
      id: 'body',
      type: 'text',
      tag: 'div',
      html:
        '<p>See <a href="#">the top</a>, <a href="/new/caf%C3%A9/">the caf\u00e9</a>, <a href="/files/My%20Menu.pdf">the menu</a> ' +
        'or <a href="https://example.com/?q=a+b" target="_blank" rel="noopener">the shop</a>.</p>\n' +
        '<p>One<br />\nTwo, <strong><em>bold and italic</em></strong>, <strong>a <a href="/new/visit-us/#a.b">link</a></strong></p>\n' +
        '<p style="text-align:center">In the middle, on the 5<sup>th</sup>, www.example.com</p>\n' +
        '<ul>\n<li>Rye\n<ul>\n<li>Seeded</li>\n</ul>\n</li>\n<li>Wheat</li>\n</ul>',
      styles: {},
    },
    { id: 'colored', type: 'text', tag: 'div', html: '<p><span style="color:#ff0000">Red</span> text</p>', styles: {} },
  ],
};
