import { ICONS } from '../components/icons.ts';
import type { Css, HeadingTag, LinkTarget, PageNode, Screen, Style } from '../page-format.ts';
import type { ElementReader, Reading } from './element.ts';
import { code } from './report.ts';
import type { Settings } from './settings.ts';
import { type Note, noteShortcodes, PLACEHOLDER_IMAGE, type Site, textOrDefault } from './site.ts';
import { readTypography } from './theme.ts';
import {
  color,
  cornersAs,
  isEmpty,
  isJson,
  type Json,
  keywordAs,
  length,
  mergeStyles,
  oneOf,
  sidesAs,
  sizeAs,
  text,
} from './values.ts';

const FULL_WIDTH: Css = { width: '100%' };
const COLUMN_PADDING: Record<string, string> = {
  default: '10px',
  no: '0',
  narrow: '5px',
  extended: '15px',
  wide: '20px',
  wider: '30px',
};
const COLUMN_WIDTHS: Record<number, string> = {
  11: '11.1111%',
  12: '12.5%',
  14: '14.2857%',
  16: '16.6667%',
  33: '33.3333%',
  66: '66.6667%',
  83: '83.3333%',
};
const TAB_BORDER = '#d5d8dc';

const LOREM_IPSUM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.';
const DEFAULT_LIST = ['check', 'times', 'dot-circle'].map((icon, index) => ({
  text: `List Item #${index + 1}`,
  selected_icon: { value: `fas fa-${icon}` },
}));
const DEFAULT_TABS = [1, 2, 3].map((number) => ({ tab_title: `Tab #${number}`, tab_content: LOREM_IPSUM }));

const alignText = keywordAs('text-align', {
  left: 'left',
  start: 'start',
  center: 'center',
  right: 'right',
  end: 'end',
  justify: 'justify',
});
const layoutTag = oneOf('div', 'section', 'header', 'footer', 'main', 'article', 'aside', 'nav');

const FLEX_POSITIONS = { 'flex-start': 'flex-start', center: 'center', 'flex-end': 'flex-end' };
const FLEX_SPACING = {
  'space-between': 'space-between',
  'space-around': 'space-around',
  'space-evenly': 'space-evenly',
};

const readSection: ElementReader = ({ element, settings, site, note, placement, readChildren }) => {
  settings.ignore('structure');
  const isFullWidth = settings.take('layout', oneOf('boxed', 'full_width')) === 'full_width';
  const columnGap = settings.take('gap', oneOf('default', 'no', 'narrow', 'extended', 'wide', 'wider')) ?? 'default';
  const heightIsCustom = settings.take('height', oneOf('default', 'min-height')) === 'min-height';

  return {
    id: element.id,
    type: 'container',
    tag: settings.take('html_tag', layoutTag) ?? 'section',
    ...hidden(settings),
    styles: {
      root: mergeStyles({ base: placement }, box(settings, '', site, note, ['top', 'bottom'])),
      inner: mergeStyles(
        { base: { display: 'flex', 'max-width': isFullWidth ? 'none' : 'var(--container-width)', margin: '0 auto' } },
        { mobile: { 'flex-wrap': 'wrap' } },
        isFullWidth ? undefined : settings.style('content_width', sizeAs('max-width')),
        heightIsCustom ? settings.style('custom_height', sizeAs('min-height')) : undefined,
        settings.style(
          'column_position',
          keywordAs('align-items', { top: 'flex-start', middle: 'center', bottom: 'flex-end' }),
        ),
        settings.take('reverse_order_mobile', oneOf('reverse-mobile'))
          ? { mobile: { 'flex-wrap': 'wrap-reverse' } }
          : undefined,
      ),
    },
    children: readChildren({ '--column-padding': COLUMN_PADDING[columnGap] ?? '10px' }),
  };
};

const readColumn: ElementReader = ({ element, settings, site, note, placement, readChildren }) => {
  const preset = settings.take('_column_size', (value) => (typeof value === 'number' ? value : undefined)) ?? 100;
  const percent = (value: unknown): Css | undefined =>
    typeof value === 'number' && value > 0 ? { width: `${value}%` } : undefined;

  return {
    id: element.id,
    type: 'container',
    tag: settings.take('html_tag', layoutTag) ?? 'div',
    ...hidden(settings),
    styles: {
      root: mergeStyles(
        { base: { ...placement, display: 'flex', 'min-width': '0', width: COLUMN_WIDTHS[preset] ?? `${preset}%` } },
        { mobile: FULL_WIDTH },
        settings.style('_inline_size', percent),
      ),
      inner: mergeStyles(
        {
          base: {
            display: 'flex',
            'flex-wrap': 'wrap',
            'align-content': 'flex-start',
            'row-gap': 'var(--widget-gap)',
            width: '100%',
            padding: 'var(--column-padding)',
          },
        },
        settings.style(
          'content_position',
          keywordAs('align-content', { top: 'flex-start', center: 'center', bottom: 'flex-end' }),
        ),
        settings.style('align', keywordAs('justify-content', { ...FLEX_POSITIONS, ...FLEX_SPACING })),
        box(settings, '', site, note),
      ),
    },
    children: readChildren(FULL_WIDTH),
  };
};

const readContainer: ElementReader = ({ element, settings, site, note, placement, readChildren }) => {
  const isBoxed = settings.take('content_width', oneOf('boxed', 'full')) !== 'full';
  const wrap = settings.style('flex_wrap', keywordAs('flex-wrap', { wrap: 'wrap', nowrap: 'nowrap' }));
  const content = mergeStyles(
    { base: { display: 'flex', 'flex-direction': 'column', gap: 'var(--widget-gap)' } },
    settings.style(
      'flex_direction',
      keywordAs('flex-direction', {
        row: 'row',
        column: 'column',
        'row-reverse': 'row-reverse',
        'column-reverse': 'column-reverse',
      }),
    ),
    settings.style('flex_justify_content', keywordAs('justify-content', { ...FLEX_POSITIONS, ...FLEX_SPACING })),
    settings.style('flex_align_items', keywordAs('align-items', { ...FLEX_POSITIONS, stretch: 'stretch' })),
    settings.style('flex_align_content', keywordAs('align-content', { ...FLEX_POSITIONS, ...FLEX_SPACING })),
    settings.style('flex_gap', flexGap),
    { mobile: { 'flex-wrap': wrap.base?.['flex-wrap'] ?? 'wrap' } },
    wrap,
  );
  const padding = mergeStyles(
    { base: { 'padding-top': '10px', 'padding-right': '10px', 'padding-bottom': '10px', 'padding-left': '10px' } },
    settings.style(
      'padding',
      sidesAs((side) => `padding-${side}`),
    ),
  );
  const frame = mergeStyles(
    { base: { ...placement, 'min-width': '0', width: '100%' } },
    settings.style('min_height', sizeAs('min-height')),
    settings.style('overflow', keywordAs('overflow', { hidden: 'hidden', auto: 'auto' })),
    box(settings, '', site, note),
    selfAlignment(settings),
  );
  return {
    id: element.id,
    type: 'container',
    tag: settings.take('html_tag', layoutTag) ?? 'div',
    ...hidden(settings),
    styles: isBoxed
      ? {
          root: mergeStyles(
            { base: { display: 'flex', 'flex-direction': 'column' } },
            frame,
            pick(padding, 'horizontal'),
          ),
          inner: mergeStyles(
            { base: { 'flex-grow': '1', width: '100%', 'max-width': 'var(--container-width)', margin: '0 auto' } },
            content,
            pick(padding, 'vertical'),
            settings.style('boxed_width', sizeAs('max-width')),
          ),
        }
      : {
          root: mergeStyles(frame, content, padding, { mobile: FULL_WIDTH }, settings.style('width', sizeAs('width'))),
        },
    children: readChildren(),
  };
};

const readHeading: ElementReader = (reading) => {
  const { element, settings, site, note } = reading;
  const link = readLink(settings, 'link', site, note);
  settings.take('size', oneOf('default'));
  const html = textOrDefault(settings, 'title', text, 'Add Your Heading Text Here', note);
  return {
    id: element.id,
    type: 'heading',
    tag:
      settings.take('header_size', oneOf<HeadingTag>('h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p')) ?? 'h2',
    html: site.html(html, note, { inline: true, insideLink: link !== undefined }),
    ...(link && { link }),
    ...hidden(settings),
    styles: {
      root: mergeStyles(
        { base: { margin: '0', 'line-height': '1' } },
        widgetFrame(reading),
        typography(reading, 'typography', 'primary'),
        colorStyle(reading, 'title_color', 'color', 'primary'),
        settings.style('align', alignText),
      ),
    },
  };
};

const readText: ElementReader = (reading) => {
  const { element, settings, site, note } = reading;
  return {
    id: element.id,
    type: 'text',
    tag: 'div',
    html: site.html(textOrDefault(settings, 'editor', text, `<p>${LOREM_IPSUM}</p>`, note), note, { curlQuotes: true }),
    ...hidden(settings),
    styles: {
      root: mergeStyles(
        widgetFrame(reading),
        typography(reading, 'typography', 'text'),
        colorStyle(reading, 'text_color', 'color', 'text'),
        settings.style('align', alignText),
      ),
    },
  };
};

const readImage: ElementReader = (reading) => {
  const { element, settings, site, note } = reading;
  const saved = settings.take('image', (value) => (isJson(value) ? value : undefined)) ?? {};
  const sizeName = settings.take('image_size', text) ?? 'large';
  const image = isEmpty(saved)
    ? null
    : site.image(isEmpty(saved.id) ? { url: saved.url } : { id: saved.id }, sizeName, note);
  if (!settings.has('image')) note('image', PLACEHOLDER_IMAGE);
  const hasCaption = settings.take('caption_source', oneOf('none', 'custom')) === 'custom';
  const caption = hasCaption ? settings.take('caption', text) : undefined;
  const hasLink = settings.take('link_to', oneOf('none', 'custom')) === 'custom';
  const link = hasLink ? readLink(settings, 'link', site, note) : undefined;

  return {
    id: element.id,
    type: 'image',
    image: image && { src: image.src, width: image.width, height: image.height },
    alt: text(saved.alt) ?? image?.alt ?? '',
    ...(caption && { caption: site.html(caption, note, { inline: true }) }),
    ...(link && { link }),
    ...hidden(settings),
    styles: {
      root: mergeStyles({ base: { 'text-align': 'center' } }, widgetFrame(reading), settings.style('align', alignText)),
      image: mergeStyles(
        { base: { display: 'inline-block', 'vertical-align': 'middle' } },
        settings.style('width', sizeAs('width')),
        settings.style('space', sizeAs('max-width')),
        settings.style('height', sizeAs('height')),
        settings.style('object-fit', keywordAs('object-fit', { cover: 'cover', contain: 'contain', fill: 'fill' })),
        border(settings, 'image_border', reading.site),
        settings.style('image_border_radius', cornersAs),
      ),
      ...(caption && {
        caption: mergeStyles(
          typography(reading, 'caption_typography', 'text'),
          colorStyle(reading, 'text_color', 'color', 'text'),
          settings.style('caption_align', alignText),
        ),
      }),
    },
  };
};

const readButton: ElementReader = (reading) => {
  const { element, settings, site, note } = reading;
  const link = settings.has('link') ? readLink(settings, 'link', site, note) : site.link('#', {}, note);
  settings.take('size', oneOf('sm'));
  settings.take('background_background', oneOf('classic'));
  settings.take('button_background_hover_background', oneOf('classic'));
  const align = settings.style('align', alignText);
  const stretched: Style = {};
  for (const screen of ['base', 'tablet', 'mobile'] as const) {
    if (align[screen]) stretched[screen] = { width: align[screen]['text-align'] === 'justify' ? '100%' : 'auto' };
  }
  return {
    id: element.id,
    type: 'button',
    html: site.html(textOrDefault(settings, 'text', text, 'Click here', note), note, {
      inline: true,
      insideLink: true,
    }),
    ...(link && { link }),
    ...hidden(settings),
    styles: {
      root: mergeStyles(widgetFrame(reading), align),
      button: mergeStyles(
        {
          base: {
            'font-size': '15px',
            'line-height': '1',
            padding: '12px 24px',
            'border-radius': '3px',
            color: '#fff',
          },
        },
        typography(reading, 'typography', 'accent'),
        colorStyle(reading, 'button_text_color', 'color'),
        colorStyle(reading, 'background_color', 'background-color', 'accent'),
        asHover(colorStyle(reading, 'hover_color', 'color')),
        asHover(colorStyle(reading, 'button_background_hover_color', 'background-color')),
        settings.style(
          'text_padding',
          sidesAs((side) => `padding-${side}`),
        ),
        border(settings, 'border', site),
        settings.style('border_radius', cornersAs),
        stretched,
      ),
    },
  };
};

const readIconList: ElementReader = (reading) => {
  const { element, settings, site, note } = reading;
  const items = listItems(settings, 'icon_list', DEFAULT_LIST, note).map((item) => {
    item.ignore('_id');
    const link = readLink(item, 'link', site, note);
    const savedIcon = item.take('selected_icon', (value) => (isJson(value) ? text(value.value) : undefined)) ?? null;
    const icon = item.has('selected_icon') || item.has('icon') ? savedIcon : 'fas fa-check';
    if (icon && !Object.hasOwn(ICONS, icon)) note('icon', code(icon));
    return {
      icon,
      html: site.html(textOrDefault(item, 'text', text, 'List Item', note), note, {
        inline: true,
        insideLink: link !== undefined,
      }),
      ...(link && { link }),
    };
  });
  return {
    id: element.id,
    type: 'icon-list',
    items,
    ...hidden(settings),
    styles: {
      root: widgetFrame(reading),
      item: settings.style(
        'icon_align',
        keywordAs('justify-content', { left: 'flex-start', center: 'center', right: 'flex-end' }),
      ),
      icon: mergeStyles(
        { base: { 'font-size': '14px', 'margin-right': '0.25em' } },
        settings.style('icon_size', sizeAs('font-size')),
        colorStyle(reading, 'icon_color', 'color', 'primary'),
      ),
      label: mergeStyles(
        { base: { 'padding-left': '5px' } },
        typography(reading, 'icon_typography', 'text'),
        colorStyle(reading, 'text_color', 'color', 'secondary'),
        settings.style('text_indent', sizeAs('padding-left')),
      ),
    },
  };
};

const readDivider: ElementReader = (reading) => {
  const { element, settings } = reading;
  return {
    id: element.id,
    type: 'divider',
    ...hidden(settings),
    styles: {
      root: mergeStyles(
        { base: { display: 'flex', 'padding-top': '15px', 'padding-bottom': '15px' } },
        widgetFrame(reading),
        settings.style('gap', sizeAs('padding-top', 'padding-bottom')),
        settings.style(
          'align',
          keywordAs('justify-content', { left: 'flex-start', center: 'center', right: 'flex-end' }),
        ),
      ),
      line: mergeStyles(
        { base: { width: '100%', height: '0', 'border-top-width': '1px', 'border-top-style': 'solid' } },
        settings.style(
          'style',
          keywordAs('border-top-style', { solid: 'solid', double: 'double', dotted: 'dotted', dashed: 'dashed' }),
        ),
        settings.style('weight', sizeAs('border-top-width')),
        colorStyle(reading, 'color', 'border-top-color', 'secondary'),
        settings.style('width', sizeAs('width')),
      ),
    },
  };
};

const readClassicTabs: ElementReader = (reading) => {
  const { element, settings, site, note } = reading;
  const items = listItems(settings, 'tabs', DEFAULT_TABS.slice(0, 2), note).map((item, index) => {
    item.ignore('_id');
    const content: PageNode = {
      id: `${element.id}-content-${index}`,
      type: 'text',
      tag: 'div',
      html: site.html(textOrDefault(item, 'tab_content', text, 'Tab Content', note), note, { curlQuotes: true }),
      styles: {},
    };
    return { label: tabTitle(item, note), children: [content] };
  });
  settings.take('type', oneOf('horizontal'));

  const line = `1px solid ${TAB_BORDER}`;
  return {
    id: element.id,
    type: 'tabs',
    items,
    ...hidden(settings),
    styles: {
      root: mergeStyles(
        { base: { display: 'flex', 'flex-direction': 'column' }, mobile: { 'border-bottom': line } },
        widgetFrame(reading),
      ),
      list: { base: { display: 'flex' }, mobile: { display: 'contents' } },
      tab: mergeStyles(
        {
          base: { padding: '21px 26px', 'line-height': '1', 'box-shadow': `inset 0 -1px ${TAB_BORDER}` },
          mobile: {
            padding: '10px',
            'line-height': '1.5',
            border: line,
            'border-bottom': '0',
            'box-shadow': 'none',
            'text-align': 'left',
          },
        },
        typography(reading, 'tab_typography', 'primary'),
        colorStyle(reading, 'tab_color', 'color', 'primary'),
      ),
      activeTab: mergeStyles(
        {
          base: { 'box-shadow': `inset 1px 1px ${TAB_BORDER}, inset -1px 0 ${TAB_BORDER}` },
          mobile: { 'box-shadow': 'none' },
        },
        colorStyle(reading, 'tab_active_color', 'color', 'accent'),
      ),
      listEnd: { base: { content: '""', 'flex-grow': '1', 'border-bottom': line }, mobile: { display: 'none' } },
      panel: mergeStyles(
        { base: { padding: '20px', border: line, 'border-top': '0' } },
        { mobile: { padding: '10px', 'border-top': line, 'border-bottom': '0' } },
        typography(reading, 'content_typography', 'text'),
        colorStyle(reading, 'content_color', 'color', 'text'),
      ),
    },
  };
};

const readNestedTabs: ElementReader = (reading) => {
  const { element, settings, note, readChildren } = reading;
  const titles = listItems(
    settings,
    'tabs',
    DEFAULT_TABS.map(({ tab_title }) => ({ tab_title })),
    note,
  ).map((item) => {
    item.ignore('_id');
    return tabTitle(item, note);
  });
  if (Array.isArray(element.elements) && element.elements.length > titles.length) return undefined;
  const panels = readChildren();

  return {
    id: element.id,
    type: 'tabs',
    items: titles.map((label, index) => ({ label, children: panels.slice(index, index + 1) })),
    ...hidden(settings),
    styles: {
      root: mergeStyles({ base: { display: 'flex', 'flex-direction': 'column', gap: '10px' } }, widgetFrame(reading)),
      list: {
        base: { display: 'flex', 'flex-wrap': 'wrap', 'justify-content': 'center', gap: '10px' },
        mobile: { display: 'contents' },
      },
      tab: mergeStyles(
        {
          base: {
            padding: '15px 35px',
            'font-family': 'var(--theme-font)',
            'line-height': '1.5',
            'background-color': '#f1f2f3',
          },
        },
        colorStyle(reading, 'title_text_color', 'color', 'secondary'),
        asHover({ base: { color: '#fff', 'background-color': 'var(--color-accent)' } }),
      ),
      activeTab: { base: { color: '#fff', 'background-color': 'var(--color-accent)' } },
    },
  };
};

export const olderFormatReaders: Record<string, ElementReader> = {
  section: readSection,
  column: readColumn,
  container: readContainer,
  heading: readHeading,
  'text-editor': readText,
  image: readImage,
  button: readButton,
  'icon-list': readIconList,
  divider: readDivider,
  tabs: readClassicTabs,
  'nested-tabs': readNestedTabs,
};

/** Settings every widget has on its Advanced tab. */
function widgetFrame({ settings, site, note, placement }: Reading): Style {
  const customWidth = settings.take('_element_width', oneOf('inherit', 'initial', 'auto'));
  const width: Record<string, Css> = { inherit: FULL_WIDTH, auto: { width: 'auto' } };
  return mergeStyles(
    { base: { ...placement, 'max-width': '100%' } },
    customWidth && { base: width[customWidth] ?? {} },
    customWidth === 'initial' ? settings.style('_element_custom_width', sizeAs('width')) : undefined,
    box(settings, '_', site, note),
    selfAlignment(settings),
  );
}

function selfAlignment(settings: Settings): Style {
  return settings.style('_flex_align_self', keywordAs('align-self', { ...FLEX_POSITIONS, stretch: 'stretch' }));
}

function box(settings: Settings, prefix: string, site: Site, note: Note, marginSides?: ('top' | 'bottom')[]): Style {
  const hasBackground = settings.take(`${prefix}background_background`, oneOf('classic')) === 'classic';
  return mergeStyles(
    settings.style(
      `${prefix}margin`,
      sidesAs((side) => `margin-${side}`, marginSides),
    ),
    settings.style(
      `${prefix}padding`,
      sidesAs((side) => `padding-${side}`),
    ),
    hasBackground ? background(settings, prefix, site, note) : undefined,
    border(settings, `${prefix}border`, site),
    settings.style(`${prefix}border_radius`, cornersAs),
  );
}

function background(settings: Settings, prefix: string, site: Site, note: Note): Style {
  const readImageUrl = (value: unknown): Css | undefined => {
    if (!isJson(value)) return undefined;
    const image = site.image(isEmpty(value.id) ? { url: value.url } : { id: value.id }, 'full', note);
    return image ? { 'background-image': `url("${image.src}")` } : undefined;
  };
  const position = (value: unknown): Css | undefined =>
    typeof value === 'string' && /^(top|center|bottom) (left|center|right)$/.test(value)
      ? { 'background-position': value }
      : undefined;
  return mergeStyles(
    settings.style(
      `${prefix}background_color`,
      asCss('background-color', color),
      asCss('background-color', site.colorVariable),
    ),
    settings.style(`${prefix}background_image`, readImageUrl),
    settings.style(`${prefix}background_position`, position),
    settings.style(
      `${prefix}background_size`,
      keywordAs('background-size', { auto: 'auto', cover: 'cover', contain: 'contain' }),
    ),
    settings.style(
      `${prefix}background_repeat`,
      keywordAs('background-repeat', {
        'no-repeat': 'no-repeat',
        repeat: 'repeat',
        'repeat-x': 'repeat-x',
        'repeat-y': 'repeat-y',
      }),
    ),
  );
}

function border(settings: Settings, prefix: string, site: Site): Style {
  const style = settings.style(
    `${prefix}_border`,
    keywordAs('border-style', {
      solid: 'solid',
      double: 'double',
      dotted: 'dotted',
      dashed: 'dashed',
      groove: 'groove',
    }),
  );
  if (!style.base) return style;
  return mergeStyles(
    style,
    settings.style(
      `${prefix}_width`,
      sidesAs((side) => `border-${side}-width`),
    ),
    settings.style(`${prefix}_color`, asCss('border-color', color), asCss('border-color', site.colorVariable)),
  );
}

function colorStyle({ settings, site }: Reading, key: string, property: string, defaultId?: string): Style {
  const fallback = defaultId && site.theme.colors.has(defaultId) ? { [property]: `var(--color-${defaultId})` } : {};
  return mergeStyles(
    { base: fallback },
    settings.style(key, asCss(property, color), asCss(property, site.colorVariable)),
  );
}

function typography({ settings, site, note }: Reading, prefix: string, defaultId: string): Style {
  const globalFont = settings.takeGlobal(`${prefix}_typography`, (value) =>
    site.typography(/^globals\/typography\?id=([\w-]+)$/.exec(String(value))?.[1] ?? ''),
  );
  if (globalFont) return globalFont;
  if (settings.take(`${prefix}_typography`, oneOf('custom'))) {
    return readTypography(settings, prefix, site.theme.fonts, note);
  }
  return site.typography(defaultId) ?? {};
}

function tabTitle(item: Settings, note: Note): string {
  const title = textOrDefault(item, 'tab_title', text, 'Tab Title', note);
  noteShortcodes(title, note);
  return title;
}

function listItems(settings: Settings, key: string, defaultItems: Json[], note: Note): Settings[] {
  if (!settings.has(key)) note('default', `${code(key)} has Elementor's ${defaultItems.length} sample items`);
  return settings.items(key, defaultItems);
}

function readLink(settings: Settings, key: string, site: Site, note: Note): LinkTarget | undefined {
  const link = settings.take(key, (value) => (isJson(value) ? value : undefined));
  if (!link || typeof link.url !== 'string' || link.url === '') return undefined;
  if (!isEmpty(link.custom_attributes)) note('setting', `Link attributes ${code(link.custom_attributes)}`);
  return site.link(link.url, { newTab: !isEmpty(link.is_external), nofollow: !isEmpty(link.nofollow) }, note);
}

function hidden(settings: Settings): { hiddenOn?: Screen[] } {
  const screens = (['desktop', 'tablet', 'mobile'] as const).filter((screen) => settings.take(`hide_${screen}`, text));
  return screens.length > 0 ? { hiddenOn: screens } : {};
}

function asCss(property: string, parse: (value: unknown) => string | undefined) {
  return (value: unknown): Css | undefined => {
    const parsed = parse(value);
    return parsed === undefined ? undefined : { [property]: parsed };
  };
}

function asHover(style: Style): Style {
  return style.base ? { hover: style.base } : {};
}

function flexGap(value: unknown): Css | undefined {
  if (!isJson(value)) return undefined;
  const row = length(value.row ?? value.size, value.unit ?? 'px');
  const column = length(value.column ?? value.size, value.unit ?? 'px');
  return row && column ? { gap: `${row} ${column}` } : undefined;
}

/** A boxed container has its horizontal padding outside the content box and its vertical padding inside. */
function pick(padding: Style, direction: 'horizontal' | 'vertical'): Style {
  const sides = direction === 'horizontal' ? ['padding-left', 'padding-right'] : ['padding-top', 'padding-bottom'];
  const picked: Style = {};
  for (const screen of ['base', 'tablet', 'mobile'] as const) {
    const css = padding[screen];
    if (css) picked[screen] = Object.fromEntries(Object.entries(css).filter(([property]) => sides.includes(property)));
  }
  return picked;
}
