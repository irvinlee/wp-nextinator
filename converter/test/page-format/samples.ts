import type { Design, PageContent, PageElement, Picture } from '../../src/page-format/index.ts';

/**
 * The hardest parts of the test sites' pages, written by hand in the shared
 * format. They come from dev/test-sites/scripts/content/.
 */

export const design: Design = {
  screens: [
    { name: 'tablet', max: 1024 },
    { name: 'mobile', max: 767 },
    { name: 'only-desktop', min: 1025 },
    { name: 'only-tablet', min: 768, max: 1024 },
    { name: 'wordpress-stacked', max: 781 },
  ],
  variables: [
    { name: 'elementor-accent', label: 'Accent', kind: 'color', value: '#2A9D8F' },
    { name: 'elementor-heading-font', label: 'Headings', kind: 'font', value: '"Playfair Display", serif' },
    { name: 'wordpress-crust', label: 'Crust', kind: 'color', value: '#7A3E1D' },
    { name: 'wordpress-space', label: 'Medium', kind: 'size', value: 'clamp(1.5rem, 5vw, 3rem)' },
  ],
  classes: [
    {
      name: 'elementor-primary-text',
      label: 'Primary',
      style: [
        { css: { 'font-family': 'var(--elementor-heading-font)', 'font-size': '54px' } },
        { screen: 'mobile', css: { 'font-size': '28px' } },
      ],
    },
    { name: 'card', label: 'Card', style: [{ css: { padding: '24px', 'background-color': '#FFF8EC' } }] },
    { name: 'highlight', label: 'Highlight', style: [{ css: { 'background-color': '#E9C46A' } }] },
  ],
  defaults: {
    page: { style: [{ css: { 'font-family': 'Lato, sans-serif' } }] },
    h1: { classes: ['elementor-primary-text'] },
    button: {
      style: [{ css: { 'background-color': 'var(--wordpress-crust)' } }, { state: 'hover', css: { opacity: '0.85' } }],
    },
  },
};

const loaf: Picture = { src: 'wp:media/5', width: 300, height: 200, alt: 'A round sourdough loaf on a board' };
const oven: Picture = { src: 'wp:media/7', width: 240, height: 240, alt: 'Loaves going into a stone oven' };

const text = (id: string, html: string): PageElement => ({ id, type: 'text', tag: 'div', html, parts: {} });

const layout: PageElement[] = [
  {
    id: 'hero',
    type: 'container',
    source: 'elementor/container',
    name: 'Welcome',
    tag: 'section',
    htmlId: 'welcome',
    cssClasses: ['container-class'],
    parts: {
      root: {
        style: [
          { css: { 'min-height': '80vh', background: 'url("wp:media/7") center / cover no-repeat fixed' } },
          { screen: 'mobile', css: { 'min-height': '60vh' } },
          { state: 'hover', css: { 'border-color': 'var(--elementor-accent)' } },
        ],
      },
      inner: { style: [{ css: { 'max-width': '500px', display: 'flex', 'flex-direction': 'column' } }] },
      overlay: {
        style: [{ css: { background: 'linear-gradient(135deg, #2B2B2B 20%, #7A3E1D 80%)', opacity: '0.6' } }],
      },
      topShape: { style: [{ css: { height: '60px', color: '#FFFFFF' } }] },
    },
    shapes: [{ edge: 'top', svg: '<svg viewBox="0 0 10 1"><path d="M0 0L5 1L10 0Z"/></svg>' }],
    children: [
      {
        id: 'hero-title',
        type: 'heading',
        source: 'elementor/heading',
        tag: 'h1',
        html: 'Words with <em>emphasis</em> &amp; an entity',
        link: { href: 'https://example.com/', newTab: true },
        parts: {
          root: {
            classes: ['elementor-primary-text'],
            style: [
              { css: { 'text-align': 'center', '-webkit-text-stroke': '2px #7A3E1D', 'mix-blend-mode': 'difference' } },
              { state: 'hover', css: { color: '#E76F51' } },
            ],
          },
        },
        animations: [{ starts: 'when-visible', effect: 'fade', from: 'bottom', duration: 1250, delay: 100 }],
      },
    ],
  },
  {
    id: 'film',
    type: 'container',
    tag: 'div',
    background: { kind: 'video', video: { src: 'wp:media/9' }, poster: oven, plays: 'forever' },
    parts: {},
    children: [
      {
        ...text('not-on-tablets', '<p>Not on tablets.</p>'),
        parts: { root: { style: [{ screen: 'only-tablet', css: { display: 'none' } }] } },
      },
    ],
  },
  {
    id: 'changing',
    type: 'container',
    tag: 'div',
    link: { href: 'wp:page/12#custom-code' },
    background: { kind: 'slideshow', pictures: [loaf, oven], seconds: 4, zooms: true },
    parts: {
      inner: {
        style: [
          { css: { display: 'grid', 'grid-template-columns': 'repeat(3, minmax(0, 1fr))', gap: '16px' } },
          { screen: 'tablet', css: { 'grid-template-columns': 'repeat(2, minmax(0, 1fr))' } },
          { screen: 'mobile', css: { 'grid-template-columns': '1fr' } },
        ],
      },
    },
    children: [],
  },
];

const olderWidgets: PageElement[] = [
  { id: 'custom-code', type: 'anchor', source: 'elementor/menu-anchor', htmlId: 'custom-code', parts: {} },
  {
    id: 'space',
    type: 'spacer',
    source: 'elementor/spacer',
    parts: { root: { style: [{ css: { height: '80px' } }, { screen: 'mobile', css: { height: '20px' } }] } },
  },
  {
    id: 'divider-text',
    type: 'divider',
    source: 'elementor/divider',
    content: { html: 'or' },
    parts: { line: { style: [{ css: { 'border-top': '4px double currentColor' } }] } },
  },
  {
    id: 'button',
    type: 'button',
    source: 'elementor/button',
    html: 'Icon after',
    link: { href: '#custom-code' },
    icon: { icon: { set: 'solid', name: 'arrow-right' }, side: 'end' },
    parts: {
      button: {
        style: [
          { css: { padding: '18px 36px', 'box-shadow': '0 6px 14px 0 rgba(0,0,0,0.3)' } },
          { state: 'hover', css: { 'background-color': '#2A9D8F', transform: 'scale(1.1)' } },
        ],
      },
    },
  },
  {
    id: 'alert',
    type: 'alert',
    source: 'elementor/alert',
    title: 'Warning',
    html: 'The oven is <strong>warm</strong>.',
    canClose: true,
    parts: { root: { style: [{ css: { 'background-color': '#FCF8E3' } }] } },
  },
  {
    id: 'image',
    type: 'image',
    source: 'elementor/image',
    picture: loaf,
    caption: 'Our country sourdough',
    link: { href: 'wp:media/5' },
    opensViewer: true,
    parts: { image: { style: [{ css: { 'border-radius': '50%', filter: 'brightness(120%) hue-rotate(90deg)' } }] } },
  },
  {
    id: 'icon',
    type: 'icon',
    source: 'elementor/icon',
    icon: { set: 'solid', name: 'clock' },
    link: { href: 'wp:page/2' },
    parts: { icon: { style: [{ css: { rotate: '15deg' } }] } },
    animations: [{ starts: 'on-hover', effect: 'wobble', duration: 1000, delay: 0 }],
  },
  {
    id: 'icon-list',
    type: 'icon-list',
    source: 'elementor/icon-list',
    items: [
      { icon: { set: 'solid', name: 'phone' }, html: '555 0100', link: { href: 'tel:5550100' } },
      { html: 'Without an icon' },
    ],
    parts: { icon: { style: [{ css: { color: 'var(--elementor-accent)' } }] } },
  },
  {
    id: 'box',
    type: 'box',
    source: 'elementor/image-box',
    visual: { picture: loaf },
    titleTag: 'h4',
    title: 'Image beside',
    html: 'The text sits next to it.',
    parts: { root: { style: [{ css: { display: 'flex', 'flex-direction': 'row' } }] } },
  },
  {
    id: 'social',
    type: 'social-icons',
    source: 'elementor/social-icons',
    items: [
      {
        icon: { set: 'brands', name: 'instagram' },
        label: 'Instagram',
        link: { href: 'https://example.com/instagram', newTab: true },
      },
    ],
    parts: {},
  },
  {
    id: 'testimonial',
    type: 'testimonial',
    source: 'elementor/testimonial',
    html: 'The rye is worth the walk.',
    picture: loaf,
    name: 'Pim Alder',
    role: 'Neighbor',
    parts: {},
  },
  {
    id: 'gallery',
    type: 'gallery',
    source: 'elementor/image-gallery',
    items: [{ picture: loaf }, { picture: oven, caption: 'The oven' }],
    opensViewer: true,
    parts: { root: { style: [{ css: { 'grid-template-columns': 'repeat(5, 1fr)' } }] } },
  },
  {
    id: 'carousel',
    type: 'carousel',
    source: 'elementor/image-carousel',
    label: 'Several slides',
    items: [{ picture: loaf, caption: 'Loaf' }, { picture: oven }],
    opensViewer: false,
    slidesShown: { all: 3, screens: { tablet: 2, mobile: 1 } },
    slidesMoved: { all: 1 },
    effect: 'slide',
    hasArrows: true,
    hasDots: true,
    pausesOnHover: true,
    startsOver: true,
    parts: {},
  },
  {
    id: 'video',
    type: 'video',
    source: 'elementor/video',
    video: { provider: 'youtube', videoId: 'XHOmBV4js_E' },
    poster: oven,
    autoplay: false,
    isMuted: false,
    startsOver: false,
    hasControls: true,
    parts: { video: { style: [{ css: { 'aspect-ratio': '16 / 9' } }] } },
  },
  {
    id: 'map',
    type: 'map',
    source: 'elementor/google_maps',
    place: 'London Eye, London, United Kingdom',
    zoom: 12,
    parts: { root: { style: [{ css: { height: '260px' } }] } },
  },
  {
    id: 'counter',
    type: 'counter',
    source: 'elementor/counter',
    from: 0,
    to: 12500,
    duration: 2000,
    separator: ',',
    prefix: '',
    suffix: '',
    titleTag: 'div',
    title: 'Loaves a year',
    parts: {},
  },
  {
    id: 'progress',
    type: 'progress',
    source: 'elementor/progress',
    titleTag: 'span',
    title: 'Sourdough',
    percent: 80,
    label: 'Nearly sold out',
    showsPercent: true,
    parts: {},
  },
  {
    id: 'rating',
    type: 'rating',
    source: 'elementor/star-rating',
    value: 7.5,
    max: 10,
    title: 'Crust',
    icon: { set: 'solid', name: 'star' },
    parts: {},
  },
  {
    id: 'audio-player',
    type: 'html',
    source: 'elementor/audio',
    html: '<iframe src="https://example.com/player" title="Player"></iframe>',
    contains: ['elementor/audio'],
    parts: {},
  },
  {
    id: 'tabs',
    type: 'tabs',
    source: 'elementor/nested-tabs',
    openItem: 0,
    isVertical: true,
    accordionOn: ['mobile'],
    items: [
      {
        label: 'Picture',
        icon: { set: 'solid', name: 'image' },
        children: [text('tab-text', '<p>Text under a picture.</p>')],
      },
      {
        label: 'Tabs again',
        children: [
          {
            id: 'inner-tabs',
            type: 'tabs',
            source: 'elementor/nested-tabs',
            openItem: 0,
            isVertical: false,
            items: [{ label: 'Inside A', children: [text('inside-a', '<p>Tabs inside tabs, part A.</p>')] }],
            parts: {},
          },
        ],
      },
    ],
    parts: { tab: { style: [{ state: 'selected', css: { color: 'var(--elementor-accent)' } }] } },
  },
  {
    id: 'questions',
    type: 'accordion',
    source: 'elementor/accordion',
    titleTag: 'h3',
    items: [{ title: 'Flour', children: [text('flour', '<p>Milled <strong>two valleys</strong> over.</p>')] }],
    icon: { set: 'solid', name: 'chevron-down' },
    openIcon: { set: 'solid', name: 'chevron-up' },
    openItems: [0],
    allowsSeveralOpen: false,
    isFaq: true,
    parts: {},
  },
];

/** One use of a component. Each use has its own IDs and texts. */
const priceCard = (use: number, product: string, price: string): PageElement => ({
  id: `price-card-${use}`,
  type: 'container',
  source: 'elementor/e-component',
  tag: 'div',
  parts: { root: { classes: ['card'] } },
  children: [
    { id: `product-${use}`, type: 'heading', source: 'elementor/e-heading', tag: 'h3', html: product, parts: {} },
    { id: `price-${use}`, type: 'text', source: 'elementor/e-paragraph', tag: 'p', html: price, parts: {} },
  ],
});

const elementor4: PageElement[] = [
  priceCard(1, 'Country sourdough', '6.50'),
  priceCard(2, 'Focaccia', '7.20'),
  {
    id: 'two-classes',
    type: 'text',
    source: 'elementor/e-paragraph',
    tag: 'p',
    html: 'Uses "Card" and "Highlight".',
    parts: { root: { classes: ['card', 'highlight'], style: [{ css: { color: '#E76F51' } }] } },
  },
  {
    id: 'effects',
    type: 'button',
    source: 'elementor/e-button',
    html: 'Point at me',
    parts: {
      button: {
        style: [
          {
            css: {
              'background-image': 'linear-gradient(#00000088, #00000088), url(wp:media/5)',
              'border-start-end-radius': '30px',
              'border-inline-start-width': '8px',
              'box-shadow': '0 2px 4px #00000033, 0 16px 32px #00000022',
              position: 'sticky',
              'inset-block-start': '0',
            },
          },
          { state: 'focus', css: { outline: '3px solid #E9C46A' } },
          { screen: 'tablet', state: 'hover', css: { color: '#FFFFFF' } },
        ],
      },
    },
    animations: [{ starts: 'on-load', effect: 'slide', from: 'left', duration: 600, delay: 100 }],
  },
  {
    id: 'ingredients',
    type: 'list',
    source: 'elementor/e-list',
    isNumbered: false,
    items: [
      {
        marker: { set: 'solid', name: 'check' },
        children: [
          { id: 'flour-item', type: 'text', source: 'elementor/e-paragraph', tag: 'p', html: 'Flour', parts: {} },
        ],
      },
    ],
    parts: {},
  },
  {
    id: 'moving-background',
    type: 'html',
    source: 'elementor/e-background-video',
    html: '<div><video muted></video><h2>Text on a moving background</h2></div>',
    contains: ['elementor/e-background-video', 'elementor/e-heading'],
    parts: {},
  },
];

const blocks: PageElement[] = [
  {
    id: 'columns',
    type: 'container',
    source: 'core/columns',
    tag: 'div',
    parts: {
      root: {
        style: [
          { css: { display: 'flex', gap: 'var(--wordpress-space)', 'align-items': 'center' } },
          { screen: 'wordpress-stacked', css: { 'flex-wrap': 'wrap' } },
        ],
      },
    },
    children: [
      {
        id: 'column',
        type: 'container',
        source: 'core/column',
        tag: 'div',
        parts: {
          root: {
            style: [{ css: { 'flex-basis': '60%' } }, { screen: 'wordpress-stacked', css: { 'flex-basis': '100%' } }],
          },
        },
        children: [text('nested-list', '<ul><li>Sourdough<ul><li>Country</li></ul></li><li>Focaccia</li></ul>')],
      },
    ],
  },
  {
    id: 'quote',
    type: 'quote',
    source: 'core/quote',
    citation: 'An invented customer',
    children: [text('quote-text', '<p>The rye is worth the walk.</p>')],
    parts: {},
  },
  {
    id: 'prices',
    type: 'table',
    source: 'core/table',
    rows: [
      {
        section: 'head',
        cells: [
          { html: 'Loaf', isHeader: true },
          { html: 'Price', isHeader: true, align: 'right' },
        ],
      },
      { section: 'body', cells: [{ html: 'Sold out until <em>Friday</em>', isHeader: false, columnSpan: 2 }] },
    ],
    parts: {},
  },
  { id: 'code', type: 'code', source: 'core/code', tag: 'code', html: '4:00  Light the oven', parts: {} },
  {
    id: 'audio',
    type: 'audio',
    source: 'core/audio',
    src: 'wp:media/11',
    autoplay: false,
    startsOver: false,
    parts: {},
  },
  {
    id: 'price-list',
    type: 'file',
    source: 'core/file',
    link: { href: 'wp:media/13' },
    html: 'Price list',
    buttonText: 'Download',
    parts: {},
  },
  {
    id: 'navigation',
    type: 'menu',
    source: 'core/navigation',
    menu: 'wp:navigation/30',
    isVertical: false,
    collapsedOn: ['mobile'],
    parts: {},
  },
];

export const samples: Record<string, PageContent> = {
  'layout and backgrounds': { item: 'wp:page/12', style: [{ css: { background: '#FFF8EC' } }], pages: [layout] },
  'widgets in the older format': { item: 'wp:page/13', pages: [olderWidgets] },
  'elements in Elementor 4': { item: 'wp:page/14', pages: [elementor4] },
  'WordPress blocks, on two numbered pages': { item: 'wp:post/15', pages: [blocks, [text('second', '<p>More.</p>')]] },
};
